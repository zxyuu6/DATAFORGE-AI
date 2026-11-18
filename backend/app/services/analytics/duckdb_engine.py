import re
import time
from typing import Dict, Any, List, Optional
import duckdb
import pandas as pd
from fastapi import HTTPException, status

FORBIDDEN_KEYWORDS = [
    r"\bdrop\b", r"\bdelete\b", r"\binsert\b", r"\bupdate\b",
    r"\balter\b", r"\bcreate\b", r"\btruncate\b", r"\battach\b",
    r"\bcopy\b", r"\binstall\b", r"\bload\b", r"\bpragma\b", r"\bimport\b"
]

class DuckDBEngine:
    def __init__(self):
        self.conn = duckdb.connect(database=":memory:", read_only=False)

    def validate_sql(self, sql_query: str) -> None:
        """
        Validates that SQL query is strictly read-only and free of destructive statements (FR-036, FR-037).
        """
        clean_sql = sql_query.strip().lower()
        if not (clean_sql.startswith("select") or clean_sql.startswith("with")):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security Violation: Only SELECT or CTE (WITH) analytical queries are permitted."
            )

        for kw_pattern in FORBIDDEN_KEYWORDS:
            if re.search(kw_pattern, clean_sql):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Security Violation: Destructive or administrative keyword detected in SQL."
                )

    def execute_query(
        self,
        df: pd.DataFrame,
        sql_query: str,
        table_name: str = "dataset"
    ) -> Dict[str, Any]:
        """
        Executes a validated read-only SQL query against a registered DataFrame view in DuckDB.
        Returns: {columns, rows, row_count, execution_time_ms}
        """
        self.validate_sql(sql_query)
        start_time = time.time()

        try:
            # Register DataFrame directly in DuckDB session
            self.conn.register(table_name, df)
            result = self.conn.execute(sql_query).fetchdf()
            execution_time = round((time.time() - start_time) * 1000, 2)

            columns = list(result.columns)
            rows = result.fillna("").to_dict(orient="records")

            return {
                "columns": columns,
                "rows": rows,
                "row_count": len(rows),
                "execution_time_ms": execution_time,
                "sql_executed": sql_query
            }
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"DuckDB Execution Error: {str(e)}"
            )
        finally:
            try:
                self.conn.unregister(table_name)
            except Exception:
                pass

duckdb_engine = DuckDBEngine()
