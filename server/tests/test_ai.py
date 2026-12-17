
import json
from types import SimpleNamespace

import pytest

from app.routes import ai as ai_module


def auth_headers(client):
    """Register and log in a fresh test reader."""
    credentials = {
        "username": "ai_test_reader",
        "email": "ai_test_reader@example.com",
        "password": "SecurePassword123!",
    }

    register_response = client.post(
        "/api/auth/register",
        json=credentials,
    )
    assert register_response.status_code in (200, 201)

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": credentials["email"],
            "password": credentials["password"],
        },
    )
    assert login_response.status_code == 200

    token = login_response.get_json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def test_ai_requires_authentication(client):
    response = client.post(
        "/api/ai/recommendations",
        json={"prompt": "Recommend a mystery novel."},
    )

    assert response.status_code == 401


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"prompt": ""},
        {"prompt": "   "},
        {"prompt": "a" * 501},
        {"prompt": 123},
    ],
)
def test_ai_rejects_invalid_prompts(client, payload):
    response = client.post(
        "/api/ai/recommendations",
        json=payload,
        headers=auth_headers(client),
    )

    assert response.status_code == 400


@pytest.mark.parametrize(
    "section_ids",
    [
        [1, 2, 3, 4, 5, 6],
        [1, 1],
        ["1"],
        [-1],
        "invalid",
    ],
)
def test_ai_rejects_invalid_section_selection(client, section_ids):
    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend a book.",
            "section_ids": section_ids,
        },
        headers=auth_headers(client),
    )

    assert response.status_code == 400


def test_ai_requires_configuration(client, monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    response = client.post(
        "/api/ai/recommendations",
        json={"prompt": "Recommend a thriller."},
        headers=auth_headers(client),
    )

    assert response.status_code == 503
    assert "error" in response.get_json()


def test_ai_returns_structured_recommendations(
    client, monkeypatch
):
    monkeypatch.setenv("OPENAI_API_KEY", "test-key-only")

    captured = {}

    class FakeResponses:
        def create(self, **kwargs):
            captured.update(kwargs)

            return SimpleNamespace(
                output_text=json.dumps({
                    "books": [
                        {
                            "title": "Rebecca",
                            "author": "Daphne du Maurier",
                            "reason": (
                                "Its atmosphere and mystery "
                                "may appeal to you."
                            ),
                        }
                    ]
                })
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            pass

        responses = FakeResponses()

    monkeypatch.setattr(ai_module, "OpenAI", FakeOpenAI)

    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend a suspenseful mystery.",
            "section_ids": [],
        },
        headers=auth_headers(client),
    )

    assert response.status_code == 200

    data = response.get_json()

    assert data["used_journal"] is False
    assert isinstance(data["recommendations"], list)
    assert len(data["recommendations"]) == 1

    recommendation = data["recommendations"][0]

    assert recommendation["title"] == "Rebecca"
    assert recommendation["author"] == "Daphne du Maurier"
    assert recommendation["reason"]

    assert captured["store"] is False

    assert captured["text"]["format"]["type"] == "json_schema"


def test_ai_handles_provider_failure(client, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "test-key-only")

    class FakeResponses:
        def create(self, **kwargs):
            raise RuntimeError("Simulated provider failure")

    class FakeOpenAI:
        def __init__(self, **kwargs):
            pass

        responses = FakeResponses()

    monkeypatch.setattr(ai_module, "OpenAI", FakeOpenAI)

    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend a fantasy novel.",
            "section_ids": [],
        },
        headers=auth_headers(client),
    )

    assert response.status_code == 502
    assert "error" in response.get_json()

    assert "Simulated provider failure" not in response.get_data(
        as_text=True
    )


def create_test_book(client, headers, title):
    response = client.post(
        "/api/books",
        json={
            "title": title,
            "author": "Test Author",
            "reading_status": "reading",
        },
        headers=headers,
    )

    assert response.status_code == 201, response.get_json()

    data = response.get_json()
    book = data.get("book", data)

    assert "id" in book, data
    return book["id"]


def create_test_section(client, headers, book_id, title, body):
    response = client.post(
        f"/api/books/{book_id}/sections",
        json={
            "title": title,
            "body": body,
        },
        headers=headers,
    )

    assert response.status_code == 201, response.get_json()

    data = response.get_json()
    section = data.get("section", data)

    assert "id" in section, data
    return section["id"]


def mock_ai_success(monkeypatch, captured):
    monkeypatch.setenv("OPENAI_API_KEY", "test-key-only")

    class FakeResponses:
        def create(self, **kwargs):
            captured.update(kwargs)

            return SimpleNamespace(
                output_text=json.dumps({
                    "books": [
                        {
                            "title": "A Test Recommendation",
                            "author": "Example Author",
                            "reason": "Matches your reading interests.",
                        }
                    ]
                })
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            pass

        responses = FakeResponses()

    monkeypatch.setattr(ai_module, "OpenAI", FakeOpenAI)


def test_ai_accepts_sections_from_multiple_owned_books(
    client, monkeypatch
):
    headers = auth_headers(client)

    first_book = create_test_book(client, headers, "First Book")
    second_book = create_test_book(client, headers, "Second Book")

    section_ids = []

    for index in range(3):
        section_ids.append(
            create_test_section(
                client,
                headers,
                first_book,
                f"First Reflection {index}",
                f"Private reflection from book one: {index}",
            )
        )

    for index in range(2):
        section_ids.append(
            create_test_section(
                client,
                headers,
                second_book,
                f"Second Reflection {index}",
                f"Private reflection from book two: {index}",
            )
        )

    captured = {}
    mock_ai_success(monkeypatch, captured)

    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend books based on my reflections.",
            "section_ids": section_ids,
        },
        headers=headers,
    )

    assert response.status_code == 200
    assert response.get_json()["used_journal"] is True

    # All five explicitly selected sections were shared.
    for index in range(3):
        assert (
            f"Private reflection from book one: {index}"
            in captured["input"]
        )

    for index in range(2):
        assert (
            f"Private reflection from book two: {index}"
            in captured["input"]
        )


def test_ai_rejects_another_users_journal_section(
    client, monkeypatch
):
    owner_headers = auth_headers(client)

    book_id = create_test_book(
        client,
        owner_headers,
        "Owner's Private Book",
    )

    private_section_id = create_test_section(
        client,
        owner_headers,
        book_id,
        "Private Thoughts",
        "This reflection must remain private.",
    )

    second_user = {
        "username": "second_ai_reader",
        "email": "second_ai_reader@example.com",
        "password": "SecurePassword123!",
    }

    assert client.post(
        "/api/auth/register",
        json=second_user,
    ).status_code in (200, 201)

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": second_user["email"],
            "password": second_user["password"],
        },
    )

    assert login_response.status_code == 200

    other_headers = {
        "Authorization": (
            f"Bearer {login_response.get_json()['access_token']}"
        )
    }

    captured = {}
    mock_ai_success(monkeypatch, captured)

    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend something.",
            "section_ids": [private_section_id],
        },
        headers=other_headers,
    )

    assert response.status_code == 403

    assert captured == {}


def test_ai_shares_only_selected_sections(client, monkeypatch):
    headers = auth_headers(client)

    book_id = create_test_book(
        client, headers, "Journal Privacy Test"
    )

    selected_id = create_test_section(
        client,
        headers,
        book_id,
        "Shared Reflection",
        "I enjoyed the surprising ending.",
    )

    create_test_section(
        client,
        headers,
        book_id,
        "Unshared Reflection",
        "THIS MUST NEVER BE SENT TO AI.",
    )

    captured = {}
    mock_ai_success(monkeypatch, captured)

    response = client.post(
        "/api/ai/recommendations",
        json={
            "prompt": "Recommend another book.",
            "section_ids": [selected_id],
        },
        headers=headers,
    )

    assert response.status_code == 200

    assert (
        "I enjoyed the surprising ending."
        in captured["input"]
    )

    assert (
        "THIS MUST NEVER BE SENT TO AI."
        not in captured["input"]
    )
