document.addEventListener('DOMContentLoaded', () => {

    const status = document.querySelector('#weather-status');
    const result = document.querySelector('#weather-result');

    const temperature = document.querySelector('#weather-temperature');
    const condition = document.querySelector('#weather-condition');
    const humidity = document.querySelector('#weather-humidity');
    const wind = document.querySelector('#weather-wind');
    const time = document.querySelector('#weather-time');

    const reloadButton = document.querySelector('#weather-reload');

    const apiUrl =
        'https://api.open-meteo.com/v1/forecast' +
        '?latitude=-8.6755' +
        '&longitude=115.2092' +
        '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
        '&timezone=Asia%2FMakassar';

    // MENERJEMAHKAN KODE CUACA
    function kondisiCuaca(code) {
        if (code === 0) return 'Cerah';
        if (code === 1) return 'Umumnya cerah';
        if (code === 2) return 'Berawan sebagian';
        if (code === 3) return 'Mendung';

        if ([45, 48].includes(code)) return 'Berkabut';

        if ([51, 53, 55, 56, 57].includes(code)) {
            return 'Gerimis';
        }

        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
            return 'Hujan';
        }

        if ([95, 96, 97, 99].includes(code)) {
            return 'Badai petir';
        }

        return 'Kondisi lainnya atau belum diketahui';
    }

    // UI STATE
    function setState(state, message) {
        status.dataset.state = state;
        status.textContent = message;

        result.hidden = state !== 'success';

        reloadButton.textContent = state === 'error'
            ? 'Coba Lagi'
            : state === 'loading'
                ? 'Memuat...'
                : 'Perbarui Cuaca';
    }

    // FETCH PUBLIC REST API
    async function muatCuaca() {
        if (reloadButton.disabled) return;

        reloadButton.disabled = true;

        setState('loading', 'Memuat data cuaca...');

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 12000);

        try {
            const res = await fetch(apiUrl, {
                signal: controller.signal
            });

            if (!res.ok) {
                throw new Error(`HTTP Error ${res.status}`);
            }

            const hasil = await res.json();

            const cuaca = hasil.current;

            if (!cuaca || !Number.isFinite(cuaca.temperature_2m)) {
                setState('empty', 'Data cuaca belum tersedia.');
                return;
            }

            temperature.textContent =
                `${cuaca.temperature_2m} °C`;

            condition.textContent =
                kondisiCuaca(cuaca.weather_code);

            humidity.textContent =
                Number.isFinite(cuaca.relative_humidity_2m)
                    ? `${cuaca.relative_humidity_2m}%`
                    : 'Tidak tersedia';

            wind.textContent =
                Number.isFinite(cuaca.wind_speed_10m)
                    ? `${cuaca.wind_speed_10m} km/jam`
                    : 'Tidak tersedia';

            time.textContent = typeof cuaca.time === 'string'
                ? `Waktu data: ${cuaca.time.replace('T', ' ')} WITA`
                : 'Waktu data tidak tersedia.';

            setState('success', 'Data cuaca berhasil dimuat.');

        } catch (error) {
            console.error(error);

            setState(
                'error',
                'Data cuaca gagal dimuat. Periksa koneksi internet.'
            );

        } finally {
            clearTimeout(timeout);

            reloadButton.disabled = false;
        }
    }

    // TOMBOL REFRESH DAN RETRY
    reloadButton.addEventListener('click', muatCuaca);

    // MEMUAT DATA AWAL
    muatCuaca();
});