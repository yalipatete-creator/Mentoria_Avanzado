/// <reference path="itemdel pedido.js" />
if (typeof (Script) === "undefined") {
    var Script = {};
}

Script.Producto = {
    Onload: function (executionContext) {
        var formContext = executionContext.getFormContext();
        Xrm.Utility.alertDialog("Llene todos los campos obligatorios antes de salvar el producto.");
    },

    OnSave: function (executionContext) {
        var formContext = executionContext.getFormContext(); 
        var eventArgs = executionContext.getEventArgs();

        var campos = [ 
            "new_nombredelproducto",
            "new_preciounitario",
            "new_categoria",
            "new_disponibleparalaventa"
        ];

        var camposVazios = [];

       
        campos.forEach(function (campo) {
            var atributo = formContext.getAttribute(campo);
            if (atributo) {
                var valor = atributo.getValue();
                if (valor === null || valor === "") {
                    camposVazios.push(campo);
                }
            }
        });

        if (camposVazios.length > 0) {
            eventArgs.preventDefault();
            Xrm.Utility.alertDialog("Llene todos los campos obligatorios antes de salvar el producto.");
        }
    }
},




    OnChange: function (executionContext) {
        Script.Producto.VisibilidadeGarantia(executionContext);
    },

    VisibilidadeGarantia: function (executionContext) {
        var formContext = executionContext.getFormContext();
        var categoria = formContext.getAttribute("new_categoria").getValue();

       
        if (categoria !== null) {

            
            if (categoria === 1 || categoria === 2) {
                formContext.ui.tabs.get("Producto").sections.get("seccion_garantia").setVisible(true);
            } else {
                formContext.ui.tabs.get("Producto").sections.get("seccion_garantia").setVisible(false);
            }

        } else {
            
            formContext.ui.tabs.get("Producto").sections.get("seccion_garantia").setVisible(false);
        }
    }

};

};
