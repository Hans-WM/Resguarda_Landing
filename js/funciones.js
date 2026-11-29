
var tiempoInactivo = 3 * 60 * 1000;   
var segundosAviso = 30;            
var timerInactividad = null;
var timerCuenta = null;
var enLlamada = false;               
var ocultoDesde = 0;

function reiniciarInactividad() {
    clearTimeout(timerInactividad);
    
    if ($("#vista-final").hasClass("oculto") === false) {
        return;
    }
    timerInactividad = setTimeout(avisarInactividad, tiempoInactivo);
}

function avisarInactividad() {
    var restante = segundosAviso;
    $("#cuenta-regresiva").text(restante);
    $("#modal-inactividad").removeClass("oculto");
    $("#boton-seguir").focus();

    timerCuenta = setInterval(function() {
        restante = restante - 1;
        $("#cuenta-regresiva").text(restante);
        if (restante <= 0) {
            clearInterval(timerCuenta);
            borrarTodo();   
        }
    }, 1000);
}

function seguirUsando() {
    clearInterval(timerCuenta);
    $("#modal-inactividad").addClass("oculto");
    reiniciarInactividad();
}


document.addEventListener("visibilitychange", function() {
    if (document.hidden && enLlamada) {
        clearTimeout(timerInactividad);
        ocultoDesde = new Date().getTime();
    } else if (!document.hidden && enLlamada) {
        enLlamada = false;
        if (new Date().getTime() - ocultoDesde > 15 * 60 * 1000) {
            borrarTodo();
        } else {
            reiniciarInactividad();
        }
    }
});


var borrarTodoOriginal = borrarTodo;
borrarTodo = function() {
    clearTimeout(timerInactividad);
    clearInterval(timerCuenta);
    $("#modal-inactividad").addClass("oculto");
    $("#lista-movimientos").empty();           
    $("#bloque-resumen").addClass("oculto");  
    borrarTodoOriginal();
};



function actualizarCheckDenuncia() {
    var total = $("#check-denuncia input").length;
    var marcados = $("#check-denuncia input:checked").length;
    var faltan = [];

    $("#check-denuncia input").each(function() {
        if (this.checked === false) {
            faltan.push($.trim($(this).parent().text()));
        }
    });

    $("#estado-check").text(marcados + " de " + total + " datos listos");

    
    if (faltan.length > 0) {
        $("#faltan-check").text("Te falta: " + faltan.join(", ") + ".").removeClass("oculto");
    } else {
        $("#faltan-check").addClass("oculto");
    }
}



function dato(id) {
    var v = $.trim($(id).val());
    if (v === "") {
        return "No recuerdo";
    }
    return v;
}

function generarResumen() {
    var tipos = {
        "#robo": "Robo (me lo arrebataron o me amenazaron)",
        "#perdida": "Pérdida",
        "#nose": "Por confirmar"
    };
    var tipo = tipos[window.location.hash] || "Robo (me lo arrebataron o me amenazaron)";
    var hora = dato("#den-fecha");
    if ($("#den-hora-no").prop("checked")) {
        hora = hora + " (hora aproximada)";
    }

    var lineas = [
        "RESUMEN DEL HECHO",
        "Tipo de incidente: " + tipo,
        "Fecha y hora: " + hora,
        "Lugar (dirección o cruce y distrito): " + dato("#den-lugar"),
        "Referencias cercanas: " + dato("#den-referencias"),
        "Hacia dónde se fue el agresor: " + dato("#den-destino"),
        "Descripción del agresor: " + dato("#den-agresor"),
        "Contenido del celular: " + dato("#den-contenido"),
        "Marca: " + dato("#den-marca"),
        "Modelo: " + dato("#den-modelo"),
        "IMEI: " + dato("#den-imei"),
        "Operador: " + $("#operador option:selected").text(),
        "Número de línea: " + dato("#den-linea"),
        "",
        "Recuerda: una denuncia grabada no se corrige, solo se amplía."
    ];

    $("#resumen-denuncia").val(lineas.join("\n"));
    $("#bloque-resumen").removeClass("oculto");
    $("#ok-copiar").addClass("oculto");
}

function copiarResumen() {
    var texto = $("#resumen-denuncia").val();
    $("#resumen-denuncia")[0].select();
    if (navigator.clipboard) {
        navigator.clipboard.writeText(texto);
    } else {
        document.execCommand("copy");
    }
    $("#ok-copiar").removeClass("oculto");
}



var movimientos = [];

function pintarMovimientos() {
    $("#lista-movimientos").empty();
    for (var i = 0; i < movimientos.length; i++) {
        var m = movimientos[i];
        var item = $("<li>").addClass("constancia constancia-pendiente");
        var monto = "S/ " + m.monto;
        if (m.aprox) {
            monto = monto + " (aproximado)";
        }
        item.append($("<strong>").text(m.comercio + " · " + m.producto));
        item.append($("<span>").addClass("nota").text(m.fecha + " · " + monto));
        $("#lista-movimientos").append(item);
    }
}



$(function() {

    
    $(document).on("click keydown touchstart mousemove scroll", function() {
        if ($("#modal-inactividad").hasClass("oculto")) {
            reiniciarInactividad();
        }
    });
    $("#boton-seguir").click(seguirUsando);
    $(document).on("click", "a[href^='tel:']", function() {
        enLlamada = true;
    });
    reiniciarInactividad();

    
    if (window.location.hash === "#nose") {
        $("#bloque-nose").removeClass("oculto");
    }

    
    $("#check-denuncia input").change(actualizarCheckDenuncia);
    actualizarCheckDenuncia();

   
    $("#boton-resumen").click(generarResumen);
    $("#boton-copiar").click(copiarResumen);

   
    $("#form-aviso").submit(function(event) {
        event.preventDefault();
        var numero = $.trim($("#aviso-numero").val());
        if (/^[0-9]{9}$/.test(numero) === false) {
            $("#error-aviso").removeClass("oculto");
            return;
        }
        $("#error-aviso").addClass("oculto");
        var mensaje = "Me robaron o perdí mi celular y uso otro equipo. No respondas pedidos de dinero hechos desde mis cuentas ni compartas códigos. Ayúdame a contactar a la policía y a mi banco.";
        window.location.href = "sms:" + numero + "?body=" + encodeURIComponent(mensaje);
        $("#aviso-numero").val("");   
    });

    
    $("#form-movimiento").submit(function(event) {
        event.preventDefault();
        var comercio = $.trim($("#mov-comercio").val());
        var monto = $.trim($("#mov-monto").val());
        if (comercio === "" || monto === "") {
            $("#error-movimiento").removeClass("oculto");
            return;
        }
        $("#error-movimiento").addClass("oculto");
        movimientos.push({
            fecha: $.trim($("#mov-fecha").val()) || "Fecha no recordada",
            monto: monto,
            aprox: $("#mov-aprox").prop("checked"),
            comercio: comercio,
            producto: $("#mov-producto").val()
        });
        $("#mov-fecha").val("");
        $("#mov-monto").val("");
        $("#mov-comercio").val("");
        $("#mov-aprox").prop("checked", false);
        pintarMovimientos();
    });
});