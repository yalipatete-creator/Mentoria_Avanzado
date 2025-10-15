if (typeof (Script) === "undefined") {
    var Script = {};
}

Script.Pedido = {

    OnLoad: function (executionContext) {
        var formContext = executionContext.getFormContext();

        // Bloquear campos según estado
        var statusAttr = formContext.getAttribute("new_estado");
        var status = statusAttr ? statusAttr.getValue() : null;

        var campos = [
            "new_numerodelpedido",
            "new_cliente",
            "new_fechadelpedido",
            "new_estado",
            "new_valortotal",
            "new_tipodeentrega",
            "new_direccionpraentrega"
        ];

        // Si el estado es "En procesamiento" (100000002) o "Entregado" (100000003)
        if (status === 100000002 || status === 100000003) {
            campos.forEach(function (campo) {
                var control = formContext.getControl(campo);
                if (control) control.setDisabled(true);
            });
        } else {
            campos.forEach(function (campo) {
                var control = formContext.getControl(campo);
                if (control) control.setDisabled(false);
            });
        }

        // Bloquear todo si el estado es Entregado o Cancelado
        if (status === 100000003 || status === 100000004) {
            formContext.ui.controls.forEach(function (control) {
                try {
                    control.setDisabled(true);
                } catch (e) { }
            });
        }

        // Validación de dirección
  
        var tipoEntregaAttr = formContext.getAttribute("new_tipodeentrega");
        if (tipoEntregaAttr) {
            tipoEntregaAttr.addOnChange(Script.Pedido.ValidarDireccion);
        }
        Script.Pedido.ValidarDireccion(executionContext);
    },

    OnChange: function (executionContext) {
        Script.Pedido.ValidarDireccion(executionContext);
    },
    ValidarDireccion: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var tipoEntregaAttr = formContext.getAttribute("new_tipodeentrega");
        var direccionAttr = formContext.getAttribute("new_direccionpraentrega");
        var direccionControl = formContext.getControl("new_direccionpraentrega");

        if (!tipoEntregaAttr || !direccionAttr || !direccionControl) return;

        var tipoEntregaValue = tipoEntregaAttr.getValue();

        // Entrega a domicilio (100000001)
        if (tipoEntregaValue === 100000001) {
            direccionControl.setDisabled(false);
            direccionAttr.setRequiredLevel("required");
        } else {
            direccionAttr.setValue(null);
            direccionAttr.setRequiredLevel("none");
            direccionControl.setDisabled(true);
        }
    },

    OnSave: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var eventArgs = executionContext.getEventArgs();

        var cliente = formContext.getAttribute("new_cliente").getValue();
        if (cliente === null) {
            eventArgs.preventDefault();
            Xrm.Utility.alertDialog("⚠️ Antes de guardar, verifique que el nombre del cliente esté completado.");
        }
    }
};
