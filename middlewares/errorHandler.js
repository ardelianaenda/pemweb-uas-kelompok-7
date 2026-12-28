module.exports = (err, req, res, next) => {
    console.error(err.stack);

    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || 500;

    // Penanganan error untuk REST API
    if (req.path === '/api' || req.path.startsWith('/api/')) {
        let pesan = 'Permintaan API gagal.';

        if (status === 400) {
            pesan = 'Permintaan tidak valid.';
        } else if (status === 404) {
            pesan = 'Endpoint API tidak ditemukan.';
        } else if (status >= 500) {
            pesan = 'Terjadi kesalahan pada server.';
        }

        return res.status(status).json({
            sukses: false,
            pesan: pesan
        });
    }
    
    res.status(status).render('error', {
        title: `Error ${status}`,
        status: status,
        message: status === 500
            ? 'Terjadi kesalahan pada server.'
            : err.message
    });
};