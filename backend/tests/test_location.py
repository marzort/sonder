from unittest.mock import MagicMock, AsyncMock, patch
from fastapi.testclient import TestClient
from main import app
from models import User, Meeting, MeetingUser, Gift
from auth import get_current_user
from database import get_db

client = TestClient(app)

def test_location_sharing_set_location_sharing_off():
    fake_user = User(
        id=1,
        location_sharing_enabled=True,
        current_location="POINT(0 0)"
    )

    mock_db = MagicMock()

    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_db] = lambda: mock_db

    response = client.post("/location/sharing", json={"enabled": False})

    assert response.status_code == 200
    assert response.json()["location_sharing_enabled"] is False
    assert fake_user.current_location is None
    mock_db.commit.assert_called_once()

    app.dependency_overrides.clear()

def test_location_sharing_set_location_sharing_on():
    fake_user = User(
        id=1,
        location_sharing_enabled=False,
        current_location=None
    )

    mock_db = MagicMock()

    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_db] = lambda: mock_db

    response = client.post("/location/sharing", json={"enabled": True})

    assert response.status_code == 200
    assert response.json()["location_sharing_enabled"] is True
    assert fake_user.location_sharing_enabled is True
    mock_db.commit.assert_called_once()

    app.dependency_overrides.clear()

def test_nearby_users_location_sharing_disabled():
    fake_user = User(
        id=1,
        location_sharing_enabled=False
    )

    app.dependency_overrides[get_current_user] = lambda: fake_user

    response = client.get("/location/nearby")

    assert response.status_code == 403
    assert response.json()["detail"] == "Location sharing is disabled."

    app.dependency_overrides.clear()

def test_nearby_users_no_current_location():
    fake_user = User(
        id=1,
        location_sharing_enabled=True,
        current_location=None
    )

    app.dependency_overrides[get_current_user] = lambda: fake_user

    response = client.get("/location/nearby")

    assert response.status_code == 400
    assert response.json()["detail"] == "Current location is not available."

    app.dependency_overrides.clear()

def test_get_nearby_users_success():
    fake_user = User(
        id=1,
        location_sharing_enabled=True,
        current_location="POINT(0 0)"
    )

    nearby_users = [
        User(
            id=2,
            username="Mary",
            location_sharing_enabled=True,
            current_location="POINT(0 0)"
        ),
        User(id=3,
             username="John",
             location_sharing_enabled=True,
             current_location="POINT(0 0)"
        )
    ]

    mock_db = MagicMock()
    mock_db.execute.return_value.fetchall.return_value = nearby_users

    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_db] = lambda: mock_db

    expected = [
        {"id": 2, "username": "Mary"},
        {"id": 3, "username": "John"}
    ]

    response = client.get("/location/nearby")

    assert response.status_code == 200
    assert response.json() == expected

    app.dependency_overrides.clear()

def test_update_location_sharing_disabled():
    fake_user = User(
        id=1,
        location_sharing_enabled=False
    )

    app.dependency_overrides[get_current_user] = lambda: fake_user

    response = client.post("/location", json={"latitude": 10.1, "longitude": 10.1, "accuracy": 10.1})

    assert response.status_code == 403
    assert response.json()["detail"] == "Location sharing is disabled."

    app.dependency_overrides.clear()

def test_update_location_success():
    fake_user = User(
        id=1,
        location_sharing_enabled=True
    )

    mock_db = MagicMock()
    mock_db.execute.return_value.fetchall.return_value = []

    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_db] = lambda: mock_db


    response = client.post("/location", json={"latitude": 10.1, "longitude": 10.1, "accuracy": 10.1})

    assert response.status_code == 200
    assert response.json()["message"] == "Location updated successfully."
    assert fake_user.current_location is not None
    assert fake_user.location_accuracy == 10.1
    mock_db.flush.assert_called_once()
    mock_db.commit.assert_called_once()

    app.dependency_overrides.clear()

def test_update_location_with_meetings():
    fake_user = User(
        id=1,
        location_sharing_enabled=True
    )

    mock_db = MagicMock()

    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_db] = lambda: mock_db

    with (
        patch("routers.location.check_for_meetings", return_value=[1, 2]),
        patch("routers.location.get_unviewed_meeting_count", return_value=3),
        patch("routers.location.manager.send_to_user", new_callable=AsyncMock) as mock_send
    ):
        response = client.post("/location", json={"latitude": 10.1, "longitude": 10.1, "accuracy": 10.1})

    assert response.status_code == 200
    assert response.json()["message"] == "Location updated successfully."
    assert mock_send.await_count == 2
    mock_send.assert_any_await(1, {"type": "meeting_count_updated", "count": 3})
    mock_send.assert_any_await(2, {"type": "meeting_count_updated", "count": 3})

    app.dependency_overrides.clear()