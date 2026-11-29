

$(function() {

  
    $("#boton-menu").click(function() {
        $("#navegacion").toggleClass("abierto");

        if ($("#navegacion").is(".abierto")) {
            $("#boton-menu").attr("aria-expanded", "true");
        } else {
            $("#boton-menu").attr("aria-expanded", "false");
        }
    });

    
    $("#navegacion a").click(function() {
        $("#navegacion").removeClass("abierto");
        $("#boton-menu").attr("aria-expanded", "false");
    });
});
