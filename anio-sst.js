// ═══════════════════════════════════════════════
//  ANIO-SST.JS — Año de trabajo del SG-SST
//  Siempre es el año actual: el 1 de enero todo pasa solo al año nuevo.
//  El año en que arrancó el edificio cuenta desde su mes de inicio
//  (data-inicio="AAAA-MM" en la etiqueta <script>); los demás, de enero a diciembre.
//
//  En el HTML:
//    <span class="sst-anio">2026</span>          → se reemplaza por el año actual
//    <span class="sst-proximo-mes"></span>       → "Enero 2027" (mes siguiente)
//    <span class="sst-mes-actual"></span>        → "Diciembre 2026" (mes en curso)
//    <span class="sst-trimestre"></span>         → "Q4 2026" (trimestre en curso)
//    <select data-periodos="meses">              → meses del año actual y del anterior
//    <select data-periodos="trimestres">         → "Q1 2027 (Ene-Mar)"…
//    <select data-periodos="meses,trimestres">   → ambos
// ═══════════════════════════════════════════════
(function () {
    var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    var TRIM = ['Ene-Mar', 'Abr-Jun', 'Jul-Sep', 'Oct-Dic'];

    var script = document.currentScript;
    var inicio = ((script && script.getAttribute('data-inicio')) || '2026-01').split('-').map(Number);
    var ANIO_INICIO = inicio[0], MES_INICIO = inicio[1] || 1;

    var anio = new Date().getFullYear();
    function primerMes(a) { return a === ANIO_INICIO ? MES_INICIO : 1; }
    function pad(n) { return String(n).padStart(2, '0'); }

    var SST = window.SST_ANIO = {
        anio: anio,
        anterior: anio - 1,
        meses: MESES,
        anioInicio: ANIO_INICIO,
        /* Mes (1-12) desde el que cuenta un año: el de inicio en el año de arranque, si no enero */
        mesInicio: primerMes(anio),
        primerMes: primerMes,
        /* Meses que cuenta el año actual (6 en el año de arranque si empezó en julio, 12 después) */
        totalMeses: 12 - primerMes(anio) + 1,
        /* Clave AAAA-MM para guardar datos de un mes (m de 1 a 12) */
        clave: function (m, a) { return (a || anio) + '-' + pad(m); },
        /* Dato de un mes guardado por año (obj['2027-01']). Hasta 2026 se guardaba como obj['mes1'],
           sin año: esos se siguen leyendo, pero solo como datos de 2026. */
        delMes: function (obj, m, a) {
            obj = obj || {}; a = a || anio;
            return obj[a + '-' + pad(m)] || (a === 2026 ? obj['mes' + m] : undefined);
        },
        /* "Enero 2027" */
        periodo: function (m, a) { return MESES[m - 1] + ' ' + (a || anio); },
        /* true si un texto de periodo ("Julio 2026", "Q3 2026 (Jul-Sep)") es del año dado */
        esDelAnio: function (texto, a) { return new RegExp('\\b' + (a || anio) + '\\b').test(String(texto || '')); }
    };

    function opcionesDe(tipos, a) {
        var html = '', desde = primerMes(a);
        if (tipos.indexOf('meses') !== -1) {
            for (var m = desde; m <= 12; m++) html += '<option value="' + SST.periodo(m, a) + '">' + SST.periodo(m, a) + '</option>';
        }
        if (tipos.indexOf('trimestres') !== -1) {
            for (var q = Math.ceil(desde / 3); q <= 4; q++) {
                var t = 'Q' + q + ' ' + a + ' (' + TRIM[q - 1] + ')';
                html += '<option value="' + t + '">' + t + '</option>';
            }
        }
        return html;
    }

    /* Año actual primero; el anterior queda abajo para registros atrasados */
    function llenarPeriodos(sel) {
        var tipos = sel.getAttribute('data-periodos') || 'meses';
        if (tipos.indexOf('meses') === -1 && tipos.indexOf('trimestres') === -1) return; // tipo desconocido: no tocar
        var previo = sel.value;
        var html = '<option value="">Seleccionar...</option>';
        [anio, anio - 1].forEach(function (a) {
            if (a < ANIO_INICIO) return;
            html += '<optgroup label="' + a + (a < anio ? ' (año anterior)' : '') + '">' + opcionesDe(tipos, a) + '</optgroup>';
        });
        sel.innerHTML = html;
        if (previo) sel.value = previo;
    }
    SST.llenarPeriodos = llenarPeriodos;

    function rellenar() {
        document.querySelectorAll('.sst-anio').forEach(function (el) { el.textContent = anio; });
        document.querySelectorAll('.sst-anio-anterior').forEach(function (el) { el.textContent = anio - 1; });
        var hoy = new Date();
        document.querySelectorAll('.sst-mes-actual').forEach(function (el) { el.textContent = MESES[hoy.getMonth()] + ' ' + anio; });
        document.querySelectorAll('.sst-trimestre').forEach(function (el) { el.textContent = 'Q' + (Math.floor(hoy.getMonth() / 3) + 1) + ' ' + anio; });
        var sig = new Date(); sig.setDate(1); sig.setMonth(sig.getMonth() + 1);
        document.querySelectorAll('.sst-proximo-mes').forEach(function (el) { el.textContent = MESES[sig.getMonth()] + ' ' + sig.getFullYear(); });
        document.querySelectorAll('select[data-periodos]').forEach(llenarPeriodos);
    }
    SST.rellenar = rellenar;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rellenar);
    else rellenar();
})();
