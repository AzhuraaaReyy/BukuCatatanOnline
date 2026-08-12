<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next)
    {
        $frontend = env('FRONTEND_URL', 'http://localhost:5173');
        $origin = $request->headers->get('Origin');
        $allowedOrigins = array_filter(array_map('trim', (array) config('cors.allowed_origins')));

        $allowedOrigin = null;
        if ($origin && in_array($origin, $allowedOrigins, true)) {
            $allowedOrigin = $origin;
        } elseif (!$origin) {
            $allowedOrigin = $frontend;
        }

        // CORS headers for preflight and normal responses
        $corsHeaders = [
            'Access-Control-Allow-Origin' => $allowedOrigin ?? $frontend,
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
            'Access-Control-Allow-Headers' => 'Content-Type, Authorization, X-Requested-With, Accept, X-CSRF-TOKEN, X-XSRF-TOKEN',
        ];

        if (config('cors.supports_credentials') ?? env('CORS_SUPPORTS_CREDENTIALS', true)) {
            $corsHeaders['Access-Control-Allow-Credentials'] = 'true';
        }

        // If preflight OPTIONS request, respond immediately with CORS headers
        if ($request->getMethod() === 'OPTIONS') {
            return response()->noContent(204)->withHeaders($corsHeaders);
        }

        $response = $next($request);

        // Basic security headers
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'no-referrer');
        $response->headers->set('Permissions-Policy', 'camera=(),microphone=()');

        // Content Security Policy - conservative for API responses
        $csp = "default-src 'none'; connect-src 'self'";
        if ($frontend) {
            $csp .= ' ' . $frontend;
        }
        $csp .= "; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'";
        $response->headers->set('Content-Security-Policy', $csp);

        // HSTS only in production
        if (app()->environment('production')) {
            $response->headers->set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
        }

        // Always add CORS headers to response
        $response->headers->set('Vary', 'Origin');
        foreach ($corsHeaders as $k => $v) {
            $response->headers->set($k, $v);
        }

        return $response;
    }
}
