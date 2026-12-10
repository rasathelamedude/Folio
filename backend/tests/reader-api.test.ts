import { afterAll, beforeAll, expect, test } from "bun:test";
import type { ApiResponse } from "../../types/api";
import type { SimpleUser } from "../../types/user";

const api = "http://127.0.0.1:3000/api/v1";
const publicReaderFields = ["id", "name", "profilePicture", "username"];
const accountCookies: string[] = [];

async function request(
  path: string,
  method = "GET",
  cookie?: string,
  body?: object,
) {
  const headers = new Headers();
  if (cookie) headers.set("Cookie", cookie);
  if (body) headers.set("Content-Type", "application/json");

  return fetch(api + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });
}

async function data<T>(response: Response): Promise<T> {
  const payload: ApiResponse<T> = await response.json();
  return payload.data;
}

async function createReader() {
  const username = `test_${crypto.randomUUID().slice(0, 12)}`;
  const email = `${username}@example.invalid`;
  const response = await request("/auth/signup", "POST", undefined, {
    name: "Folio Test Reader",
    username,
    email,
    password: crypto.randomUUID(),
  });
  expect(response.status).toBe(201);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";", 1)[0])
    .join("; ");
  accountCookies.push(cookie);
  const { user } = await data<{ user: SimpleUser }>(response);
  return { user, email, cookie };
}

let reader: Awaited<ReturnType<typeof createReader>>;
let author: Awaited<ReturnType<typeof createReader>>;
let postId: number;

beforeAll(async () => {
  reader = await createReader();
  author = await createReader();

  const response = await request("/content/posts", "POST", author.cookie, {
    content: "I tried pausing at the end of a chapter to write down one idea.",
  });
  expect(response.status).toBe(201);
  const { post } = await data<{ post: { id: number } }>(response);
  postId = post.id;
});

afterAll(async () => {
  const responses = await Promise.all(
    accountCookies.map((cookie) => request("/users/account", "DELETE", cookie)),
  );
  for (const response of responses) expect(response.status).toBe(204);
});

test("public reader discovery uses the public profile fields", async () => {
  const suggestions = await request("/content/users/suggestions");
  expect(suggestions.status).toBe(200);
  const { suggestedUsers } = await data<{ suggestedUsers: SimpleUser[] }>(
    suggestions,
  );
  expect(suggestedUsers.length).toBeGreaterThan(0);
  for (const user of suggestedUsers) {
    expect(Object.keys(user).sort()).toEqual(publicReaderFields);
  }

  const profile = await request(`/users?username=${reader.user.username}`);
  expect(profile.status).toBe(200);
  const { user } = await data<{ user: SimpleUser }>(profile);
  expect(user.id).toBe(reader.user.id);
  expect(Object.keys(user).sort()).toEqual(publicReaderFields);
});

test("repeating a follow returns 409 and one follow record", async () => {
  const body = { followed_user_id: author.user.id };
  expect(
    (await request("/content/follows", "POST", reader.cookie, body)).status,
  ).toBe(201);
  expect(
    (await request("/content/follows", "POST", reader.cookie, body)).status,
  ).toBe(409);

  const response = await request(`/users/${author.user.id}/followers`);
  expect(response.status).toBe(200);
  const { followers } = await data<{ followers: SimpleUser[] }>(response);
  expect(followers.map(({ id }) => id)).toEqual([reader.user.id]);
});

test("repeating a post like returns 409", async () => {
  const body = { postId };
  expect(
    (await request("/content/likes", "POST", reader.cookie, body)).status,
  ).toBe(201);
  expect(
    (await request("/content/likes", "POST", reader.cookie, body)).status,
  ).toBe(409);
});

test("liking a missing post or comment returns 404", async () => {
  const missingPost = await request("/content/likes", "POST", reader.cookie, {
    postId: 0,
  });
  const missingComment = await request(
    "/content/likes",
    "POST",
    reader.cookie,
    {
      commentId: 0,
    },
  );
  expect(missingPost.status).toBe(404);
  expect(missingComment.status).toBe(404);
});

test("duplicate email returns 409 during signup and account updates", async () => {
  const signup = await request("/auth/signup", "POST", undefined, {
    name: "Folio Test Reader",
    username: `${reader.user.username}_duplicate`,
    email: reader.email,
    password: crypto.randomUUID(),
  });
  expect(signup.status).toBe(409);

  const update = await request("/users/account", "PATCH", author.cookie, {
    email: reader.email,
  });
  expect(update.status).toBe(409);
});
