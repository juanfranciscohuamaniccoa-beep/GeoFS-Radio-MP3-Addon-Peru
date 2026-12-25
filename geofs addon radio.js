
// ==UserScript==
// @name         GeoFS MP3 Player
// @namespace    GeoFS-Music
// @version      1.2
// @author       juanchitovt
// @description  Reproductor de música MP3 local para GeoFS
// @match        https://www.geo-fs.com/*
// @match        https://geo-fs.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    // Evitar instalaciones duplicadas
    if (document.getElementById('geofs-mp3')) return;

    // =========================================
    // ESTILOS
    // =========================================

    const style = document.createElement('style');

    style.textContent = `
        #geofs-mp3 {
            position: fixed;
            top: 120px;
            right: 20px;
            width: 300px;
            background: #101c2b;
            color: white;
            border: 2px solid #00bfff;
            border-radius: 14px;
            padding: 15px;
            z-index: 9999999;
            font-family: Arial, sans-serif;
            box-shadow: 0 5px 25px #000;
            box-sizing: border-box;
        }

        #geofs-mp3 h2 {
            text-align: center;
            color: #00bfff;
            margin: 8px;
        }

        #geofs-mp3 button,
        #mp3-restore {
            background: #087db5;
            color: white;
            border: none;
            border-radius: 7px;
            padding: 9px;
            cursor: pointer;
            margin: 3px;
        }

        #geofs-mp3 button:hover,
        #mp3-restore:hover {
            background: #00aaff;
        }

        #geofs-mp3 input {
            max-width: 100%;
        }

        #geofs-mp3 .controls {
            text-align: center;
            margin: 12px;
        }

        #geofs-mp3 .song {
            padding: 9px;
            cursor: pointer;
            border-bottom: 1px solid #35465b;
            overflow-wrap: anywhere;
            font-size: 13px;
        }

        #geofs-mp3 .song:hover {
            background: #087db5;
        }

        #mp3-restore {
            position: fixed;
            top: 120px;
            right: 20px;
            z-index: 99999999;
            border: 2px solid #00bfff;
            border-radius: 10px;
            padding: 12px;
            font-weight: bold;
            font-size: 14px;
            box-shadow: 0 4px 15px #000;
        }
    `;

    document.head.appendChild(style);

    // =========================================
    // INTERFAZ
    // =========================================

    const panel = document.createElement('div');
    panel.id = 'geofs-mp3';

    panel.innerHTML = `
        <button id="mp3-close"
            style="float:right;background:#b83232">
            X
        </button>

        <h2>✈ GEOFS RADIO</h2>

        <p style="text-align:center">
            🎵 MP3 MUSIC PLAYER
        </p>

        <input
            type="file"
            id="mp3-files"
            accept=".mp3,audio/mpeg"
            multiple
        >

        <p id="mp3-status"
            style="font-size:12px;color:#80dfff">
            Selecciona tus archivos MP3
        </p>

        <p id="mp3-title"
            style="text-align:center;font-size:13px">
            Ninguna canción
        </p>

        <audio id="mp3-audio"></audio>

        <div class="controls">
            <button id="mp3-prev">⏮</button>
            <button id="mp3-play">▶</button>
            <button id="mp3-next">⏭</button>
        </div>

        <label>🔊 Volumen</label>

        <input
            type="range"
            id="mp3-volume"
            min="0"
            max="1"
            step="0.01"
            value="0.8"
            style="width:100%"
        >

        <div id="mp3-list"
            style="max-height:140px;overflow-y:auto;
            background:#1b2b3e;margin-top:10px">
        </div>

        <p style="font-size:10px;text-align:center;color:#80dfff">
            GEOFS MP3 PLAYER 1.2 | juanchitovt
        </p>
    `;

    document.body.appendChild(panel);

    // =========================================
    // VARIABLES
    // =========================================

    const $ = id => panel.querySelector('#' + id);

    const audio = $('mp3-audio');
    const files = $('mp3-files');
    const songsList = $('mp3-list');

    let songs = [];
    let current = 0;

    // =========================================
    // LISTA DE CANCIONES
    // =========================================

    function render() {
        songsList.replaceChildren();

        songs.forEach((song, index) => {
            const item = document.createElement('div');

            item.className = 'song';

            item.textContent =
                (index === current ? '▶ ' : '♪ ') +
                song.name;

            item.onclick = () => loadSong(index);

            songsList.appendChild(item);
        });
    }

    // =========================================
    // CARGAR CANCION
    // =========================================

    function loadSong(index) {
        if (!songs.length) return;

        current = index;

        audio.src = songs[current].url;

        $('mp3-title').textContent =
            songs[current].name;

        render();

        audio.play().then(() => {
            $('mp3-status').textContent =
                'Reproduciendo música';
        }).catch(() => {
            $('mp3-status').textContent =
                'Pulsa Play para reproducir';
        });
    }

    // =========================================
    // SELECCIONAR ARCHIVOS MP3
    // =========================================

    files.onchange = () => {
        const selected = Array.from(files.files);

        const valid = selected.filter(file =>
            file.name.toLowerCase().endsWith('.mp3') &&
            (!file.type || file.type === 'audio/mpeg')
        );

        songs.forEach(song =>
            URL.revokeObjectURL(song.url)
        );

        songs = valid.map(file => ({
            name: file.name,
            url: URL.createObjectURL(file)
        }));

        current = 0;

        if (!songs.length) {
            audio.pause();
            audio.removeAttribute('src');

            $('mp3-title').textContent = 'Sin canciones';
            $('mp3-status').textContent =
                'No se encontraron archivos MP3';

            $('mp3-play').textContent = '▶';

            render();
            return;
        }

        $('mp3-status').textContent =
            songs.length + ' canciones MP3 cargadas';

        loadSong(0);
    };

    // =========================================
    // PLAY / PAUSE
    // =========================================

    $('mp3-play').onclick = () => {
        if (!songs.length) {
            $('mp3-status').textContent =
                'Primero selecciona archivos MP3';
            return;
        }

        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    };

    audio.onplay = () => {
        $('mp3-play').textContent = '⏸';
    };

    audio.onpause = () => {
        $('mp3-play').textContent = '▶';
    };

    // =========================================
    // SIGUIENTE CANCION
    // =========================================

    $('mp3-next').onclick = () => {
        if (songs.length) {
            loadSong((current + 1) % songs.length);
        }
    };

    // =========================================
    // CANCION ANTERIOR
    // =========================================

    $('mp3-prev').onclick = () => {
        if (songs.length) {
            loadSong(
                (current - 1 + songs.length) % songs.length
            );
        }
    };

    // =========================================
    // REPRODUCCION AUTOMATICA
    // =========================================

    audio.onended = () => {
        if (songs.length) {
            loadSong((current + 1) % songs.length);
        }
    };

    // =========================================
    // VOLUMEN
    // =========================================

    $('mp3-volume').oninput = event => {
        audio.volume = Number(event.target.value);
    };

    audio.volume = 0.8;

    // =========================================
    // OCULTAR Y RESTAURAR
    // =========================================

    $('mp3-close').onclick = () => {
        panel.style.display = 'none';

        let restore = document.getElementById('mp3-restore');

        if (!restore) {
            restore = document.createElement('button');

            restore.id = 'mp3-restore';
            restore.textContent = '🎵 GEOFS RADIO';

            restore.onclick = () => {
                panel.style.display = 'block';
                restore.remove();
            };

            document.body.appendChild(restore);
        }
    };

    // =========================================
    // INICIO
    // =========================================

    console.log(
        'GEOFS MP3 PLAYER 1.2 iniciado - juanchitovt'
    );

})();
