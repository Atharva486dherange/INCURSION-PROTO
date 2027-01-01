"""Keep existing cases private. Only newly created cases have an access digest."""
import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade():
    op.add_column("citizen_cases", sa.Column("access_digest", sa.String(64), nullable=True))


def downgrade():
    op.drop_column("citizen_cases", "access_digest")
