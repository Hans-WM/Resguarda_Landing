

var pasos = [
    { nombre: "Tarjetas y billeteras", minutos: 2, estado: "pendiente" },
    { nombre: "Línea móvil", minutos: 3, estado: "pendiente" },
    { nombre: "Denuncia policial", minutos: 4, estado: "pendiente" }
];


var entidades = [
    { nombre: "BCP", visible: "01 311 9898", telefono: "013119898", estado: "pendiente", hora: "" },
    { nombre: "Interbank", visible: "01 311 9000", telefono: "013119000", estado: "pendiente", hora: "" },
    { nombre: "Yape", visible: "01 939 339 299", telefono: "019393399299", estado: "pendiente", hora: "" }
];


var operadores = {
    claro: { nombre: "Claro", visible: "0800 00123", telefono: "080000123" },
    movistar: { nombre: "Movistar", visible: "104", telefono: "104" },
    entel: { nombre: "Entel", visible: "123", telefono: "123" },
    bitel: { nombre: "Bitel", visible: "123", telefono: "123" }
};

var lineaBloqueada = false;
var horaLinea = "";
var horaDenuncia = "";

var minutosTotales = 8;




function mostrarVista(id) {
    $(".vista").addClass("oculto");
    $("#" + id).removeClass("oculto");
}


function abrirSalir() {
    $("#modal-salir").removeClass("oculto");
}

function cerrarSalir() {
    $("#modal-salir").addClass("oculto");
}





function abrirPaso(numero) {
    if (pasos[numero - 1].estado !== "hecho") {
        pasos[numero - 1].estado = "en-curso";
    }
    actualizarPanel();
    mostrarVista("vista-paso" + numero);
}


function contarPendientes() {
    var total = 0;
    for (var i = 0; i < entidades.length; i++) {
        if (entidades[i].estado === "pendiente") {
            total = total + 1;
        }
    }
    return total;
}


function terminarPaso(numero) {
    if (numero === 1 && contarPendientes() > 0) {
        pasos[0].estado = "pendiente";
    } else if (numero === 2 && lineaBloqueada === false) {
        pasos[1].estado = "pendiente";
    } else {
        pasos[numero - 1].estado = "hecho";
    }

    if (numero === 3) {
        horaDenuncia = new Date().toLocaleString();
    }

    actualizarPanel();

    if (numero < 3) {
        abrirPaso(numero + 1);
    } else {
        verConstancias();
    }
}


function actualizarPanel() {
    var hechos = 0;
    var textos = { "pendiente": "Pendiente", "en-curso": "En curso", "hecho": "Hecho" };

    for (var i = 0; i < pasos.length; i++) {
        var etiqueta = $("#estado-paso-" + (i + 1));
        etiqueta.text(textos[pasos[i].estado]);
        etiqueta.removeClass("pendiente");
        etiqueta.removeClass("en-curso");
        etiqueta.removeClass("hecho");
        etiqueta.addClass(pasos[i].estado);

        if (pasos[i].estado === "hecho") {
            hechos = hechos + 1;
        }
    }

    $("#texto-progreso").text(hechos + " de 3 pasos completados");
    $("#barra-progreso").css("width", (hechos * 100 / 3) + "%");
    
    $("#tiempo").text("~" + (minutosTotales - hechos * 2) + " min restantes");
}



function pintarEntidades() {
    var resueltas = 0;
    var botonRojoUsado = false;
    $("#lista-entidades").empty();

    for (var i = 0; i < entidades.length; i++) {
        var e = entidades[i];
        var item = $("<li>").addClass("entidad");

        item.append($("<strong>").text(e.nombre));
        item.append($("<span>").addClass("nota").text("Canal oficial · " + e.visible));

        var estado = $("<span>").addClass("estado");
        var botones = $("<div>").addClass("acciones");

        if (e.estado === "pendiente") {
            estado.addClass("pendiente").text("Pendiente");
            
            var llamar = $("<a>").attr("href", "tel:" + e.telefono).text("Llamar");
            if (botonRojoUsado === false) {
                llamar.addClass("rojoB");
                botonRojoUsado = true;
            } else {
                llamar.addClass("btn-borde");
            }
            botones.append(llamar);
            botones.append($("<button>").addClass("btn-borde").attr("type", "button")
                .attr("onclick", "marcarEntidad(" + i + ", 'bloqueada')").text("Ya bloqueé"));
            botones.append($("<button>").addClass("btn-borde").attr("type", "button")
                .attr("onclick", "marcarEntidad(" + i + ", 'no-aplica')").text("No aplica"));
        } else {
            resueltas = resueltas + 1;
            if (e.estado === "bloqueada") {
                estado.addClass("hecho").text("Bloqueada");
            } else {
                estado.addClass("gris").text("No aplica");
            }
            botones.append($("<button>").addClass("btn-texto").attr("type", "button")
                .attr("onclick", "marcarEntidad(" + i + ", 'pendiente')").text("Cambiar estado"));
        }

        item.append(estado);
        item.append(botones);
        $("#lista-entidades").append(item);
    }

    $("#contador-entidades").text(resueltas + " de " + entidades.length + " entidades resueltas");
}

function marcarEntidad(indice, estado) {
    entidades[indice].estado = estado;
    if (estado === "bloqueada") {
        entidades[indice].hora = new Date().toLocaleString();
    } else {
        entidades[indice].hora = "";
    }
    pintarEntidades();
}



function marcarLinea() {
    lineaBloqueada = !lineaBloqueada;

    if (lineaBloqueada) {
        horaLinea = new Date().toLocaleString();
        $("#boton-linea").text("Deshacer: aún no la bloqueo");
        $("#linea-ok").removeClass("oculto");
        $("#canal-operador").addClass("canal-hecho");
        $("#boton-fin-paso2").text("Línea protegida, continuar");
    } else {
        horaLinea = "";
        $("#boton-linea").text("Ya bloqueé mi línea");
        $("#linea-ok").addClass("oculto");
        $("#canal-operador").removeClass("canal-hecho");
        $("#boton-fin-paso2").text("Continuar por ahora");
    }
}




function agregarConstancia(titulo, detalle, pendiente) {
    var item = $("<li>").addClass("constancia");
    if (pendiente) {
        item.addClass("constancia-pendiente");
    }
    item.append($("<strong>").text(titulo));
    item.append($("<span>").addClass("nota").text(detalle));
    $("#lista-constancias").append(item);
}

function verConstancias() {
    var hayPendientes = false;
    var codigoBancos = $("#codigo-bancos").val();
    var codigoLinea = $("#codigo-linea").val();
    var numeroDenuncia = $("#numero-denuncia").val();

    $("#lista-constancias").empty();

    
    for (var i = 0; i < entidades.length; i++) {
        if (entidades[i].estado === "bloqueada") {
            var texto = entidades[i].hora;
            if (codigoBancos !== "") {
                texto = texto + " · Reporte: " + codigoBancos;
            }
            agregarConstancia("Bloqueo registrado · " + entidades[i].nombre, texto, false);
        } else if (entidades[i].estado === "pendiente") {
            agregarConstancia("Pendiente · " + entidades[i].nombre, "Aún no marcaste el bloqueo", true);
            hayPendientes = true;
        }
    }

    
    var operador = operadores[$("#operador").val()].nombre;
    if (lineaBloqueada) {
        var textoLinea = horaLinea;
        if (codigoLinea !== "") {
            textoLinea = textoLinea + " · Reporte: " + codigoLinea;
        }
        agregarConstancia("Bloqueo de línea · " + operador, textoLinea, false);
    } else {
        agregarConstancia("Pendiente · Bloqueo de línea " + operador, "Aún no marcaste el bloqueo", true);
        hayPendientes = true;
    }

    
    if (pasos[2].estado === "hecho") {
        var textoDenuncia = horaDenuncia;
        if (numeroDenuncia !== "") {
            textoDenuncia = textoDenuncia + " · N.° " + numeroDenuncia;
        } else {
            textoDenuncia = textoDenuncia + " · Sin número registrado";
        }
        agregarConstancia("Denuncia registrada", textoDenuncia, false);
    } else {
        agregarConstancia("Pendiente · Denuncia policial", "Aún no finalizaste el paso 3", true);
        hayPendientes = true;
    }

    if (hayPendientes) {
        $("#aviso-pendientes").removeClass("oculto");
    } else {
        $("#aviso-pendientes").addClass("oculto");
    }

    mostrarVista("vista-constancias");
}




function borrarTodo() {
    
    $("input[type='text']").val("");
    $("input[type='tel']").val("");
    $("input[type='email']").val("");
    $("input[type='number']").val("");
    $("input[type='date']").val("");
    $("textarea").val("");
    $("input[type='checkbox']").prop("checked", false);

    
    $("#lista-constancias").empty();
    lineaBloqueada = false;
    for (var i = 0; i < pasos.length; i++) {
        pasos[i].estado = "pendiente";
    }
    for (var k = 0; k < entidades.length; k++) {
        entidades[k].estado = "pendiente";
        entidades[k].hora = "";
    }

    
    $("#modal-salir").addClass("oculto");
    $("#flujo").addClass("oculto");
    $(".barra-prestado").addClass("oculto");
    $("#tiempo").addClass("oculto");
    $("#vista-final").removeClass("oculto");
}




$(function() {

    pintarEntidades();
    actualizarPanel();

    
    if (window.location.hash === "#perdida") {
        $("#bloque-perdida").removeClass("oculto");
    }

    
    $("#den-fecha").val(new Date().toLocaleString());

    
    $("#operador").change(function() {
        var op = operadores[$("#operador").val()];
        $("#nombre-operador").text(op.nombre);
        $("#numero-operador").text(op.visible);
        $("#llamar-operador").attr("href", "tel:" + op.telefono);
    });

    
    $("#form-entidad").submit(function(event) {
        event.preventDefault();
        var nombre = $("#nueva-nombre").val();
        var telefono = $("#nueva-telefono").val();

        if (nombre === "" || telefono === "") {
            $("#error-entidad").removeClass("oculto");
            return;
        }

        $("#error-entidad").addClass("oculto");
        entidades.push({ nombre: nombre, visible: telefono, telefono: telefono, estado: "pendiente", hora: "" });
        $("#nueva-nombre").val("");
        $("#nueva-telefono").val("");
        pintarEntidades();
    });

    
    $("#form-denuncia").submit(function(event) {
        event.preventDefault();
    });

    
    $("#form-correo").submit(function(event) {
        event.preventDefault();
        $("#ok-correo").removeClass("oculto");
    });
});
