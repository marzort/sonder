from unittest.mock import MagicMock
from fastapi.testclient import TestClient
from main import app
from models import User, Avatar, Flower, Gift
from auth import get_current_user
from database import get_db

client = TestClient(app)

def override_get_current_user():
    fake_user = User()
    fake_user.id = 1
    return fake_user

def test_get_gifts_empty():
    mock_db = MagicMock()
    mock_db.scalars.return_value.unique.return_value.all.return_value = []

    app.dependency_overrides[get_current_user] = override_get_current_user
    app.dependency_overrides[get_db] = lambda: mock_db

    response = client.get("/gifts")

    assert response.status_code == 200
    assert response.json() == []

    app.dependency_overrides.clear()

def test_get_gifts():
    mock_db = MagicMock()

    fake_giver_avatar = Avatar(
        eyes="default",
        mouth="smile",
        hair="short",
        clothes="tshirt",
        skin_color="#F5CBA7",
        hair_color="#00000000",
        clothes_color="#3498DB"
    )

    fake_giver_flower = Flower(
        id=3,
        name="Calla Lily",
        fact="The surrounding 'petal' is actually a spathe that guards this plant's true flowers at its center."
    )

    fake_giver = User(
        id=2,
        username="Mary",
        greeting="Hello!",
        avatar=fake_giver_avatar
    )

    fake_gift = Gift(
        id=10,
        giver=fake_giver,
        flower=fake_giver_flower
    )

    mock_db.scalars.return_value.unique.return_value.all.return_value = [fake_gift]

    app.dependency_overrides[get_current_user] = override_get_current_user
    app.dependency_overrides[get_db] = lambda: mock_db

    response = client.get("/gifts")

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data == [
        {
            "id": 10,
            "given_by": {
                "id": 2,
                "username": "Mary",
                "greeting": "Hello!",
                "avatar": {
                    "eyes": "default",
                    "mouth": "smile",
                    "hair": "short",
                    "clothes": "tshirt",
                    "skin_color": "#F5CBA7",
                    "hair_color": "#00000000",
                    "clothes_color": "#3498DB"
                }
            },
            "gift_choice": {
                "id": 3,
                "name": "Calla Lily",
                "fact": "The surrounding 'petal' is actually a spathe that guards this plant's true flowers at its center."
            }
        }
    ]

    app.dependency_overrides.clear()

    