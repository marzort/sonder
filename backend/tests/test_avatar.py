from unittest.mock import MagicMock
from fastapi.testclient import TestClient
from main import app
from auth import get_current_user
from database import get_db
from models import User, Avatar

client = TestClient(app)

def override_get_current_user():
    fake_user = User()
    fake_user.id = 1
    return fake_user

def test_update_avatar_success():
    fake_avatar = Avatar(
        user_id=1,
        eyes="default",
        mouth="smile",
        hair="short",
        clothes="tshirt",
        skin_color="#F5CBA7",
        hair_color="#00000000",
        clothes_color="#3498DB"
    )

    mock_db = MagicMock()
    mock_db.execute.return_value.scalar_one_or_none.return_value = fake_avatar

    app.dependency_overrides[get_current_user] = override_get_current_user
    app.dependency_overrides[get_db] = lambda: mock_db

    payload = {
        "eyes": "happy",
        "mouth": "grin",
        "hair": "curly",
        "clothes": "hoodie",
        "skin_color": "#E0AC69",
        "hair_color": "#4A2C2A",
        "clothes_color": "#E74C3C",
    }

    response = client.put("/avatar", json=payload)

    assert response.status_code == 200
    assert response.json()["hair"] == "curly"
    assert response.json()["clothes"] == "hoodie"
    mock_db.commit.assert_called_once()

    app.dependency_overrides.clear()

def test_update_avatar_not_found():
    mock_db = MagicMock()
    mock_db.execute.return_value.scalar_one_or_none.return_value = None

    app.dependency_overrides[get_current_user] = override_get_current_user
    app.dependency_overrides[get_db] = lambda: mock_db

    payload = {
        "eyes": "happy",
        "mouth": "grin",
        "hair": "curly",
        "clothes": "hoodie",
        "skin_color": "#E0AC69",
        "hair_color": "#4A2C2A",
        "clothes_color": "#E74C3C",
    }

    response = client.put("/avatar", json=payload)

    assert response.status_code == 404
    assert response.json()["detail"] == "Avatar not found"

    app.dependency_overrides.clear()

def test_update_avatar_invalid_payload():
    app.dependency_overrides[get_current_user] = override_get_current_user

    response = client.put("/avatar", json={"eyes": "happy"})

    assert response.status_code == 422

    app.dependency_overrides.clear()

def test_update_avatar_unauthorized():
    response = client.put("/avatar", json={})
    assert response.status_code in (401, 403)

    app.dependency_overrides.clear()