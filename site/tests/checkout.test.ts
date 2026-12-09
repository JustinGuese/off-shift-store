import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { startCheckout } from '../src/lib/checkout';
import { apiUrl, FUNNEL_SITE } from '../src/config/site';

describe('startCheckout', () => {
  const initialUrl = 'https://off-shift.shop/products/posture-brace';

  beforeEach(() => {
    vi.stubGlobal('location', {
      href: initialUrl,
    });
    document.cookie = '';
    delete (window as unknown as { fbq?: unknown }).fbq;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('posts exact body to apiUrl(/v1/checkout/session) and redirects window.location.href on 200', async () => {
    document.cookie = '_fbp=fb.1.1680000000.123456789';
    document.cookie = '_fbc=fb.1.1680000000.987654321';

    const checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_session123';
    let requestUrl: string | undefined;
    let requestOptions: RequestInit | undefined;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, options: RequestInit) => {
        requestUrl = url;
        requestOptions = options;
        return {
          ok: true,
          status: 200,
          json: async () => ({ url: checkoutUrl }),
        } as unknown as Response;
      })
    );

    const result = await startCheckout('posture-brace');

    expect(result).toEqual({ ok: true });
    expect(requestUrl).toBe(apiUrl('/v1/checkout/session'));
    expect(requestOptions?.method).toBe('POST');
    expect(requestOptions?.headers).toEqual({ 'Content-Type': 'application/json' });

    const body = JSON.parse(requestOptions?.body as string);
    expect(body).toEqual({
      site: FUNNEL_SITE,
      produkt: 'posture-brace',
      event_id: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      ),
      fbp: 'fb.1.1680000000.123456789',
      fbc: 'fb.1.1680000000.987654321',
      page: initialUrl,
      ads_consent: false,
    });

    expect(window.location.href).toBe(checkoutUrl);
  });

  it('sends a multi-line cart as items and reports the whole cart to the pixel', async () => {
    const fbqMock = vi.fn();
    window.fbq = fbqMock;
    let body: Record<string, unknown> = {};

    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, options: RequestInit) => {
        body = JSON.parse(options.body as string);
        return { ok: true, status: 200, json: async () => ({ url: 'https://x.test' }) } as unknown as Response;
      })
    );

    await startCheckout([
      { slug: 'neck-massager', quantity: 3 },
      { slug: 'posture-brace', quantity: 1 },
    ]);

    expect(body.produkt).toBe('neck-massager');
    expect(body.items).toEqual([
      { produkt: 'neck-massager', quantity: 3 },
      { produkt: 'posture-brace', quantity: 1 },
    ]);
    const [, event, params] = fbqMock.mock.calls[0];
    expect(event).toBe('InitiateCheckout');
    expect(params).toMatchObject({
      content_ids: ['neck-massager', 'posture-brace'],
      num_items: 4,
      value: 134.96,
      currency: 'USD',
    });
  });

  it('calls fbq with the same eventID as the posted event_id when window.fbq exists', async () => {
    const fbqMock = vi.fn();
    window.fbq = fbqMock;

    let capturedEventId: string | undefined;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, options: RequestInit) => {
        const body = JSON.parse(options.body as string);
        capturedEventId = body.event_id;
        return {
          ok: true,
          status: 200,
          json: async () => ({ url: 'https://checkout.stripe.com/c/pay/cs_test_abc' }),
        } as unknown as Response;
      })
    );

    const result = await startCheckout('neck-massager');

    expect(result).toEqual({ ok: true });
    expect(capturedEventId).toBeDefined();
    expect(fbqMock).toHaveBeenCalledTimes(1);
    expect(fbqMock).toHaveBeenCalledWith(
      'track',
      'InitiateCheckout',
      {
        content_ids: ['neck-massager'],
        content_type: 'product',
        content_name: 'EMS Pulse Neck Massager',
        value: 34.99,
        currency: 'USD',
        num_items: 1,
      },
      { eventID: capturedEventId }
    );
  });

  it('returns 404 message when server responds with 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return {
          ok: false,
          status: 404,
          json: async () => ({ message: 'Not found' }),
        } as unknown as Response;
      })
    );

    const result = await startCheckout('non-existent-product');

    expect(result).toEqual({
      ok: false,
      message: "This item isn't available right now.",
    });
    expect(window.location.href).toBe(initialUrl);
  });

  it('returns generic message when server responds with 503', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return {
          ok: false,
          status: 503,
          json: async () => ({ message: 'Service unavailable' }),
        } as unknown as Response;
      })
    );

    const result = await startCheckout('posture-brace');

    expect(result).toEqual({
      ok: false,
      message: 'Checkout is temporarily unavailable. Please try again.',
    });
    expect(window.location.href).toBe(initialUrl);
  });

  it('returns generic message on other error responses (e.g. 500)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return {
          ok: false,
          status: 500,
          json: async () => ({ message: 'Internal server error' }),
        } as unknown as Response;
      })
    );

    const result = await startCheckout('posture-brace');

    expect(result).toEqual({
      ok: false,
      message: 'Checkout is temporarily unavailable. Please try again.',
    });
    expect(window.location.href).toBe(initialUrl);
  });

  it('returns generic message on fetch network error/rejection', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('Network failure');
      })
    );

    const result = await startCheckout('posture-brace');

    expect(result).toEqual({
      ok: false,
      message: 'Checkout is temporarily unavailable. Please try again.',
    });
    expect(window.location.href).toBe(initialUrl);
  });
});
