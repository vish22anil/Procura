from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """
    Base class for all SQLAlchemy ORM models in Procura.
    Business models will inherit from this base in subsequent phases.
    """
    pass
