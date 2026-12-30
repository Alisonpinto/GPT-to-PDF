import { NextResponse } from 'next/server';
import { bytesToMegabytes, getPdfGenerationStats, type PdfGenerationStats } from '../../../lib/pdf-stats';
import { enforceStatsRateLimit } from '../../../lib/abuse-protection';
import { getClientIp, logSecurityEvent } from '../../../lib/security';
import { withTimeout } from '../../../lib/with-timeout';

export const runtime = 'nodejs';

const STATS_CACHE_CONTROL = 'public, max-age=15, s-maxage=30, stale-while-revalidate=60';
const STATS_NO_STORE = 'no-store';
const STATS_TIMEOUT_MS = 5000;
const STATS_MEMORY_CACHE_TTL_MS = 15_000;

let cachedStats: { value: PdfGenerationStats; expiresAt: number } | null = null;

function readCachedStats(now = Date.now()): PdfGenerationStats | null {
  if (!cachedStats || cachedStats.expiresAt <= now) {
    cachedStats = null;
    return null;
  }
  return cachedStats.value;
}

function writeCachedStats(value: PdfGenerationStats, now = Date.now()) {
  cachedStats = { value, expiresAt: now + STATS_MEMORY_CACHE_TTL_MS };
}

function statsResponse(stats: PdfGenerationStats) {
  return NextResponse.json(
    {
      pdfGeneratedCount: stats.pdfGeneratedCount,
      pdfGeneratedMegabytes: bytesToMegabytes(stats.pdfGeneratedBytes),
      pdfGeneratedBytes: stats.pdfGeneratedBytes
    },
    { headers: { 'Cache-Control': STATS_CACHE_CONTROL } }
  );
}

function unavailableResponse() {
  return NextResponse.json(
    { error: 'Statistics temporarily unavailable' },
    {
      status: 503,
      headers: {
        'Retry-After': '30',
        'Cache-Control': STATS_NO_STORE
      }
    }
  );
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = await enforceStatsRateLimit(ip);

  if (!rateLimit.success) {
    if (rateLimit.unavailable) {
      logSecurityEvent('warn', 'BACKGROUND_OPERATION_FAILED', {
        operation: 'stats_endpoint_unavailable',
        reason: 'rate_limit_unavailable',
        ipKnown: ip !== 'unknown'
      });
      return unavailableResponse();
    }

    logSecurityEvent('warn', 'RATE_LIMIT_EXCEEDED', {
      route: '/api/stats',
      ip,
      limit: rateLimit.limit,
      remaining: rateLimit.remaining
    });

    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimit.retryAfterSeconds),
          'X-RateLimit-Limit': String(rateLimit.limit),
          'X-RateLimit-Remaining': String(rateLimit.remaining),
          'Cache-Control': STATS_NO_STORE
        }
      }
    );
  }

  const cached = readCachedStats();
  if (cached) {
    return statsResponse(cached);
  }

  try {
    const stats = await withTimeout(getPdfGenerationStats(), STATS_TIMEOUT_MS);
    if (!stats) {
      logSecurityEvent('warn', 'BACKGROUND_OPERATION_FAILED', {
        operation: 'stats_endpoint_unavailable',
        reason: 'stats_timeout_or_missing'
      });
      return unavailableResponse();
    }

    writeCachedStats(stats);
    return statsResponse(stats);
  } catch (error) {
    logSecurityEvent('error', 'BACKGROUND_OPERATION_FAILED', {
      operation: 'stats_endpoint_unavailable',
      reason: 'stats_query_error',
      errorType: error instanceof Error ? error.name : typeof error
    });
    return unavailableResponse();
  }
}
