def register_and_login(client):
    client.post(
        "/api/auth/register",
        json={
            "username": "reader1",
            "email": "reader1@example.com",
            "password": "secure-password-123",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "reader1@example.com", "password": "secure-password-123"},
    )

    assert response.status_code == 200

    return response.get_json()["access_token"]


def test_books_require_authentication(client):
    response = client.get("/api/books")

    assert response.status_code == 401


def test_create_and_list_books(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/books",
        headers=headers,
        json={
            "title": "Jane Eyre",
            "author": "Charlotte Brontë",
            "reading_status": "reading",
        },
    )

    assert created.status_code == 201

    response = client.get("/api/books", headers=headers)

    assert response.status_code == 200
    assert response.get_json()["pagination"]["total"] == 1
    assert response.get_json()["books"][0]["title"] == "Jane Eyre"


def test_get_unknown_book_returns_404(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/api/books/999999", headers=headers)

    assert response.status_code == 404


def test_update_book(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/books",
        headers=headers,
        json={"title": "Jane Eyre", "reading_status": "reading"},
    )

    book_id = created.get_json()["book"]["id"]

    response = client.patch(
        f"/api/books/{book_id}",
        headers=headers,
        json={"reading_status": "finished", "rating": 5, "date_finished": "2026-12-10"},
    )

    assert response.status_code == 200

    book = response.get_json()["book"]

    assert book["title"] == "Jane Eyre"
    assert book["reading_status"] == "finished"
    assert book["rating"] == 5


def test_invalid_rating_is_rejected(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/api/books", headers=headers, json={"title": "Jane Eyre"})

    book_id = created.get_json()["book"]["id"]

    response = client.patch(
        f"/api/books/{book_id}", headers=headers, json={"rating": 9}
    )

    assert response.status_code == 400


def test_delete_book(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/api/books", headers=headers, json={"title": "Jane Eyre"})

    book_id = created.get_json()["book"]["id"]

    delete_response = client.delete(f"/api/books/{book_id}", headers=headers)

    assert delete_response.status_code == 204

    get_response = client.get(f"/api/books/{book_id}", headers=headers)

    assert get_response.status_code == 404


def test_user_cannot_access_another_users_book(client):
    token1 = register_and_login(client)
    headers1 = {"Authorization": f"Bearer {token1}"}

    created = client.post(
        "/api/books", headers=headers1, json={"title": "Private Journal Book"}
    )

    book_id = created.get_json()["book"]["id"]

    client.post(
        "/api/auth/register",
        json={
            "username": "reader2",
            "email": "reader2@example.com",
            "password": "secure-password-456",
        },
    )

    login2 = client.post(
        "/api/auth/login",
        json={"email": "reader2@example.com", "password": "secure-password-456"},
    )

    token2 = login2.get_json()["access_token"]
    headers2 = {"Authorization": f"Bearer {token2}"}

    # Reader 2 cannot view Reader 1's book
    assert client.get(f"/api/books/{book_id}", headers=headers2).status_code == 404

    # Reader 2 cannot edit Reader 1's book
    assert (
        client.patch(
            f"/api/books/{book_id}", headers=headers2, json={"title": "Changed Title"}
        ).status_code
        == 404
    )

    # Reader 2 cannot delete Reader 1's book
    assert client.delete(f"/api/books/{book_id}", headers=headers2).status_code == 404

    # Reader 2's library must not contain Reader 1's book
    library2 = client.get("/api/books", headers=headers2)

    assert library2.status_code == 200
    assert library2.get_json()["books"] == []

    # Reader 1 must still have their original book
    library1 = client.get("/api/books", headers=headers1)

    assert library1.get_json()["pagination"]["total"] == 1
    assert library1.get_json()["books"][0]["title"] == "Private Journal Book"


def test_books_pagination(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    for index in range(12):
        response = client.post(
            "/api/books",
            headers=headers,
            json={
                "title": f"Test Book {index}",
                "reading_status": "tbr",
            },
        )

        assert response.status_code == 201

    response = client.get(
        "/api/books?page=1&per_page=5",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.get_json()

    assert len(data["books"]) == 5
    assert data["pagination"]["total"] == 12
    assert data["pagination"]["pages"] == 3
    assert data["pagination"]["has_next"] is True
    assert data["pagination"]["has_prev"] is False

    second_response = client.get(
        "/api/books?page=2&per_page=5",
        headers=headers,
    )

    second_data = second_response.get_json()

    assert len(second_data["books"]) == 5
    assert second_data["pagination"]["page"] == 2
    assert second_data["pagination"]["has_prev"] is True

    first_ids = {book["id"] for book in data["books"]}
    second_ids = {book["id"] for book in second_data["books"]}

    assert first_ids.isdisjoint(second_ids)


def test_cannot_create_finished_book_without_completion_details(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    response = client.post(
        "/api/books",
        headers=headers,
        json={
            "title": "Jane Eyre",
            "reading_status": "finished",
        },
    )

    assert response.status_code == 400
    assert response.get_json()["error"] == ("Finished books must have a rating.")


def test_cannot_finish_book_without_date(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/books",
        headers=headers,
        json={
            "title": "Jane Eyre",
            "reading_status": "reading",
        },
    )

    book_id = created.get_json()["book"]["id"]

    response = client.patch(
        f"/api/books/{book_id}",
        headers=headers,
        json={
            "reading_status": "finished",
            "rating": 5,
        },
    )

    assert response.status_code == 400
    assert response.get_json()["error"] == ("Finished books must have a date finished.")


def test_finish_book_with_rating_and_date(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/books",
        headers=headers,
        json={
            "title": "Jane Eyre",
            "reading_status": "reading",
        },
    )

    book_id = created.get_json()["book"]["id"]

    response = client.patch(
        f"/api/books/{book_id}",
        headers=headers,
        json={
            "reading_status": "finished",
            "rating": 5,
            "date_finished": "2026-12-10",
        },
    )

    assert response.status_code == 200

    book = response.get_json()["book"]

    assert book["reading_status"] == "finished"
    assert book["rating"] == 5
    assert book["date_finished"] == "2026-12-10"


def test_cannot_remove_rating_from_finished_book(client):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/books",
        headers=headers,
        json={
            "title": "Jane Eyre",
            "reading_status": "finished",
            "rating": 5,
            "date_finished": "2026-12-10",
        },
    )

    assert created.status_code == 201

    book_id = created.get_json()["book"]["id"]

    response = client.patch(
        f"/api/books/{book_id}",
        headers=headers,
        json={"rating": None},
    )

    assert response.status_code == 400
