<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes — SPA Fallback Routing
|--------------------------------------------------------------------------
| Serves static built index.html from public folder for all React SPA routes
| preventing 404 errors on browser page refresh.
*/

Route::get('/{any?}', function () {
    $indexPath = public_path('index.html');
    if (file_exists($indexPath)) {
        return response()->file($indexPath);
    }
    return response()->json([
        'message' => 'Frontend production build belum tersedia. Silakan jalankan `npm run build` di folder frontend.',
    ], 404);
})->where('any', '^(?!api).*$');
