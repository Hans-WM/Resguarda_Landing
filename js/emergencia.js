
$(function() {

    
    $("#boton-continuar").click(function() {
        $("#modal-aviso").addClass("oculto");
    });

    
  
    function marcar() {
        $(".opcion").removeClass("seleccionada");
        $("input[name='situacion']:checked").closest(".opcion").addClass("seleccionada");
    }

    $("input[name='situacion']").change(function() {
        marcar();
    });
    marcar();

    
    $("#form-emergencia").submit(function(event) {
        event.preventDefault();
        var situacion = $("input[name='situacion']:checked").val();
        window.location.href = "plan.html#" + situacion;
    });
});
