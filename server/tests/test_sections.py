def create_reader(client, username, email):
    password = "secure-password-123"

    response = client.post(
        "/api/auth/register",
        json={"username": username, "email": email, "password": password},
    )
    assert response.status_code == 201

    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    assert response.status_code == 200

    return {"Authorization": f"Bearer {response.get_json()['access_token']}"}


def create_test_book(client, headers):
    response = client.post("/api/books", headers=headers, json={"title": "Jane Eyre"})

    assert response.status_code == 201
    return response.get_json()["book"]["id"]


def create_test_section(client, headers, book_id):
    response = client.post(
        f"/api/books/{book_id}/sections",
        headers=headers,
        json={"title": "Favorite Quotes", "body": "My first reflection."},
    )

    assert response.status_code == 201
    return response.get_json()["section"]["id"]


def test_update_section(client):
    headers = create_reader(client, "reader1", "reader1@example.com")
    book_id = create_test_book(client, headers)
    section_id = create_test_section(client, headers, book_id)

    response = client.patch(
        f"/api/books/{book_id}/sections/{section_id}",
        headers=headers,
        json={"title": "Character Reflections", "body": "My updated thoughts."},
    )

    assert response.status_code == 200

    section = response.get_json()["section"]

    assert section["title"] == "Character Reflections"
    assert section["body"] == "My updated thoughts."


def test_delete_section(client):
    headers = create_reader(client, "reader1", "reader1@example.com")
    book_id = create_test_book(client, headers)
    section_id = create_test_section(client, headers, book_id)

    response = client.delete(
        f"/api/books/{book_id}/sections/{section_id}", headers=headers
    )

    assert response.status_code == 204

    remaining = client.get(f"/api/books/{book_id}/sections", headers=headers)

    assert remaining.status_code == 200
    assert remaining.get_json()["sections"] == []


def test_user_cannot_access_another_users_sections(client):
    reader1 = create_reader(client, "reader1", "reader1@example.com")
    book_id = create_test_book(client, reader1)
    section_id = create_test_section(client, reader1, book_id)

    reader2 = create_reader(client, "reader2", "reader2@example.com")

    base_url = f"/api/books/{book_id}/sections"
    section_url = f"{base_url}/{section_id}"

    # Reader 2 cannot list Reader 1's sections.
    assert client.get(base_url, headers=reader2).status_code == 404

    # Reader 2 cannot add a section to Reader 1's book.
    assert (
        client.post(
            base_url, headers=reader2, json={"title": "Unauthorized entry"}
        ).status_code
        == 404
    )

    # Reader 2 cannot edit Reader 1's section.
    assert (
        client.patch(
            section_url, headers=reader2, json={"body": "Changed by another user"}
        ).status_code
        == 404
    )

    # Reader 2 cannot delete Reader 1's section.
    assert client.delete(section_url, headers=reader2).status_code == 404

    # Reader 1's original journal remains unchanged.
    response = client.get(base_url, headers=reader1)

    assert response.status_code == 200
    assert response.get_json()["count"] == 1
    assert response.get_json()["sections"][0]["body"] == "My first reflection."


def test_reorder_sections(client):
    headers = create_reader(client, "reader1", "reader1@example.com")
    book_id = create_test_book(client, headers)

    first_id = create_test_section(client, headers, book_id)

    second_response = client.post(
        f"/api/books/{book_id}/sections",
        headers=headers,
        json={"title": "Final Thoughts", "body": ""},
    )
    second_id = second_response.get_json()["section"]["id"]

    response = client.put(
        f"/api/books/{book_id}/sections/reorder",
        headers=headers,
        json={"section_ids": [second_id, first_id]},
    )

    assert response.status_code == 200

    sections = response.get_json()["sections"]

    assert [section["id"] for section in sections] == [second_id, first_id]
    assert [section["position"] for section in sections] == [0, 1]

    # Confirm the order persists in the database.
    reloaded = client.get(f"/api/books/{book_id}/sections", headers=headers)

    assert [section["id"] for section in reloaded.get_json()["sections"]] == [
        second_id,
        first_id,
    ]


def test_reorder_rejects_missing_sections(client):
    headers = create_reader(client, "reader1", "reader1@example.com")
    book_id = create_test_book(client, headers)
    create_test_section(client, headers, book_id)

    response = client.put(
        f"/api/books/{book_id}/sections/reorder",
        headers=headers,
        json={"section_ids": []},
    )

    assert response.status_code == 400
