import { test, expect } from '@playwright/test';

// API tests against Restful Booker, a public practice API.
// The admin credentials below are published in its documentation.
const API = 'https://restful-booker.herokuapp.com';

const booking = {
  firstname: 'Test',
  lastname: 'Tester',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
  additionalneeds: 'Breakfast',
};

test.describe.configure({ mode: 'serial' });

let id: number;
let token: string;

test('create a booking', async ({ request }) => {
  const res = await request.post(`${API}/booking`, { data: booking });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(typeof body.bookingid).toBe('number');
  expect(body.booking).toMatchObject(booking);
  id = body.bookingid;
});

test('read the booking back', async ({ request }) => {
  const res = await request.get(`${API}/booking/${id}`);
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject(booking);
});

test('update without a token is rejected (403)', async ({ request }) => {
  const res = await request.put(`${API}/booking/${id}`, { data: { ...booking, firstname: 'Hacker' } });
  expect(res.status()).toBe(403);
});

test('get a token and update the booking', async ({ request }) => {
  const auth = await request.post(`${API}/auth`, { data: { username: 'admin', password: 'password123' } });
  token = (await auth.json()).token;
  expect(token).toBeTruthy();

  const res = await request.put(`${API}/booking/${id}`, {
    data: { ...booking, totalprice: 200 },
    headers: { Cookie: `token=${token}` },
  });
  expect(res.status()).toBe(200);
  expect((await res.json()).totalprice).toBe(200);
});

test('delete the booking, then it is gone (404)', async ({ request }) => {
  const del = await request.delete(`${API}/booking/${id}`, { headers: { Cookie: `token=${token}` } });
  expect(del.status()).toBe(201);
  const res = await request.get(`${API}/booking/${id}`);
  expect(res.status()).toBe(404);
});

test('a wrong password does not give a token', async ({ request }) => {
  const res = await request.post(`${API}/auth`, { data: { username: 'admin', password: 'wrong' } });
  expect((await res.json()).token).toBeUndefined();
});
