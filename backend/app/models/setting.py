from sqlalchemy import Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base, TimestampMixin


class ScoringSetting(Base, TimestampMixin):
    """Single row holding the weights used to score uploaded proposals."""
    __tablename__ = "scoring_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    technical_weight: Mapped[int] = mapped_column(Integer, nullable=False, default=45)
    commercial_weight: Mapped[int] = mapped_column(Integer, nullable=False, default=40)
    risk_weight: Mapped[int] = mapped_column(Integer, nullable=False, default=15)
    min_coverage: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
