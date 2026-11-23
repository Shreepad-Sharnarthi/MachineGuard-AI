import asyncio
import asyncpg
from app.core.config import settings

async def main():
    try:
        # Connect to maintenance database 'postgres'
        conn = await asyncpg.connect(
            user=settings.POSTGRES_USER,
            password=settings.POSTGRES_PASSWORD,
            host=settings.POSTGRES_HOST,
            port=settings.POSTGRES_PORT,
            database="postgres",
        )
        exists = await conn.fetchval(
            "SELECT 1 FROM pg_database WHERE datname = $1", settings.POSTGRES_DB
        )
        if not exists:
            # CREATE DATABASE cannot be executed within a prepared transaction
            await conn.execute(f'CREATE DATABASE "{settings.POSTGRES_DB}"')
            print(f"Database '{settings.POSTGRES_DB}' created successfully!")
        else:
            print(f"Database '{settings.POSTGRES_DB}' already exists.")
        await conn.close()
    except Exception as e:
        print(f"Could not initialize database '{settings.POSTGRES_DB}': {e}")

if __name__ == "__main__":
    asyncio.run(main())
