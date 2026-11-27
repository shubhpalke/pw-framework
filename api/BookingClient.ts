import { APIRequestContext, APIResponse, test } from '@playwright/test';

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

export class BookingClient {
  private token?: string;
  constructor(private readonly request: APIRequestContext) {}

  async authenticate(username = 'admin', password = 'password123'): Promise<string> {
    return test.step(`API: POST /auth as ${username}`, async () => {
      const res = await this.request.post('/auth', { data: { username, password } });
      const body = await res.json();
      this.token = body.token;
      return body.token as string;
    });
  }

  private get authHeaders() {
    return { Cookie: `token=${this.token}`, Accept: 'application/json' };
  }

  list(query?: Record<string, string>): Promise<APIResponse> {
    return test.step('API: GET /booking', () => this.request.get('/booking', { params: query }));
  }
  get(id: number): Promise<APIResponse> {
    return test.step(`API: GET /booking/${id}`, () =>
      this.request.get(`/booking/${id}`, { headers: { Accept: 'application/json' } }));
  }
  create(data: Booking): Promise<APIResponse> {
    return test.step('API: POST /booking', () =>
      this.request.post('/booking', { data, headers: { Accept: 'application/json' } }));
  }
  update(id: number, data: Booking): Promise<APIResponse> {
    return test.step(`API: PUT /booking/${id}`, () =>
      this.request.put(`/booking/${id}`, { data, headers: this.authHeaders }));
  }
  patch(id: number, data: Partial<Booking>): Promise<APIResponse> {
    return test.step(`API: PATCH /booking/${id}`, () =>
      this.request.patch(`/booking/${id}`, { data, headers: this.authHeaders }));
  }
  remove(id: number): Promise<APIResponse> {
    return test.step(`API: DELETE /booking/${id}`, () =>
      this.request.delete(`/booking/${id}`, { headers: this.authHeaders }));
  }
}

export const sampleBooking = (overrides: Partial<Booking> = {}): Booking => ({
  firstname: 'Shubham',
  lastname: 'Palke',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' },
  additionalneeds: 'Breakfast',
  ...overrides,
});
