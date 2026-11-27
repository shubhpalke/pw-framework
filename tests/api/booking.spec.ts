import { test, expect } from '@playwright/test';
import { BookingClient, sampleBooking } from '../../api/BookingClient';

test.describe.configure({ mode: 'serial' }); // tests share one created booking

test.describe('Restful-Booker', () => {
  let client: BookingClient;
  let bookingId: number;

  test.beforeAll(async ({ playwright, baseURL }) => {
    const ctx = await playwright.request.newContext({ baseURL });
    client = new BookingClient(ctx);
    await client.authenticate();
  });

  test('auth returns a token', async ({ request }) => {
    const res = await request.post('/auth', { data: { username: 'admin', password: 'password123' } });
    expect(res.status()).toBe(200);
    expect((await res.json()).token).toBeTruthy();
  });

  test('auth with bad credentials does not return a token', async ({ request }) => {
    const res = await request.post('/auth', { data: { username: 'admin', password: 'nope' } });
    expect((await res.json()).token).toBeUndefined();
  });

  test('create booking', async () => {
    const payload = sampleBooking();
    const res = await client.create(payload);
    expect(res.status()).toBe(200);
    const body = await res.json();
    bookingId = body.bookingid;
    expect(bookingId).toBeGreaterThan(0);
    expect(body.booking).toMatchObject(payload);
  });

  test('get booking by id', async () => {
    const res = await client.get(bookingId);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ firstname: 'Shubham', lastname: 'Palke' });
  });

  test('list bookings contains created id', async () => {
    const res = await client.list();
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingId);
  });

  test('update booking (PUT)', async () => {
    const res = await client.update(bookingId, sampleBooking({ firstname: 'Updated', totalprice: 999 }));
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ firstname: 'Updated', totalprice: 999 });
  });

  test('partial update booking (PATCH)', async () => {
    const res = await client.patch(bookingId, { lastname: 'Patched' });
    expect(res.status()).toBe(200);
    expect((await res.json()).lastname).toBe('Patched');
  });

  test('update without token is forbidden', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, {
      data: sampleBooking(),
      headers: { Accept: 'application/json' },
    });
    expect(res.status()).toBe(403);
  });

  test('delete booking then get returns 404', async () => {
    const del = await client.remove(bookingId);
    expect(del.status()).toBe(201); // Restful-Booker returns 201 Created on delete
    expect((await client.get(bookingId)).status()).toBe(404);
  });
});
