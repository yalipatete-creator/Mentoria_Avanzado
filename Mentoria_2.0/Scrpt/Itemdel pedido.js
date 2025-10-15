if (typeof (Script) === "undefined") { var Script = {}; }

Script.ItemPedido = {

    OnLoad: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var precio = formContext.getAttribute("new_preciounitario").getValue();
        if (precio === null || precio === 0) {
            formContext.getAttribute("new_preciounitario").setValue(10);
        }
    },

    OnChangeProducto: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var producto = formContext.getAttribute("new_productoitem").getValue();
        formContext.getControl("new_cantidad").setDisabled(producto === null);
    },

    OnChangeCantidadOPrecio: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var cantidad = formContext.getAttribute("new_cantidad").getValue();
        var precio = formContext.getAttribute("new_preciounitario").getValue();
        if (cantidad != null && precio != null) {
            formContext.getAttribute("new_valortotaldelitem").setValue(cantidad * precio);
        }
    },

    ControlarCantidad: function (executionContext) {
        
        Script.ItemPedido.OnChangeCantidadOPrecio(executionContext);
    },

    OnSave: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var cantidad = formContext.getAttribute("new_cantidad").getValue();
        var eventArgs = executionContext.getEventArgs();

        if (cantidad < 1) {
            eventArgs.preventDefault();
            Xrm.Utility.alertDialog("La cantidad debe ser al menos 1.");
        }
    }
};
