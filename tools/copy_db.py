import os
import ssl
import sys

from sqlalchemy import create_engine, func, select, text

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import create_app
from extensions import db

TABLES = ["anonymous_users", "identity_tokens", "categories", "notes"]


def main():
    source_url = os.environ.get("SOURCE_DATABASE_URL")
    if not source_url:
        sys.exit("SOURCE_DATABASE_URL belum diset.")
    connect_args = {"ssl": ssl.create_default_context()} if os.environ.get("SOURCE_SSL") == "true" else {}
    source = create_engine(source_url, connect_args=connect_args)

    app = create_app()
    with app.app_context():
        db.create_all()
        target = db.engine
        meta = db.metadata
        with target.connect() as check:
            existing = check.scalar(select(func.count()).select_from(meta.tables["anonymous_users"]))
        if existing:
            sys.exit(f"Database tujuan sudah berisi {existing} pengguna; batal.")

        with source.connect() as src, target.begin() as dst:
            for name in TABLES:
                table = meta.tables[name]
                rows = [dict(r._mapping) for r in src.execute(select(table))]
                if rows:
                    dst.execute(table.insert(), rows)
                print(f"{name}: {len(rows)}")
            if target.dialect.name == "postgresql":
                for name in TABLES:
                    dst.execute(text(
                        f"SELECT setval(pg_get_serial_sequence('{name}', 'id'), "
                        f"COALESCE((SELECT MAX(id) FROM {name}), 0) + 1, false)"
                    ))
    print("Selesai.")


if __name__ == "__main__":
    main()
