using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;


namespace Mentoria.Plugins
{
    public class PluginPedidoPreUpdate : IPlugin
    {
        public void Execute(IServiceProvider serviceProvider)
        {
            Entity target = null;
            Entity preImage = null;

            // 1. Obter o contexto da execução
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));

            // 2. Criar serviço para acessar o Dataverse
            var serviceFactory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            var service = serviceFactory.CreateOrganizationService(context.UserId);

            // 3. Tracing Service para logar informações
            var tracing = (ITracingService)serviceProvider.GetService(typeof(ITracingService));

            try
            {
                // --- Target (datos que estan siendo actualizados) ---
                if (context.InputParameters.Contains("Target") && context.InputParameters["Target"] is Entity)
                {
                    target = (Entity)context.InputParameters["Target"];
                }

                // --- Pre Image (datos antes de la actualización) ---
                if (context.PreEntityImages.Contains("PreImage") && context.PreEntityImages["PreImage"] != null)
                {
                    preImage = (Entity)context.PreEntityImages["PreImage"];
                }

                // ===============================
                //   Lógica de Negócio
                // ===============================

                OptionSetValue estado = null;

                // Si el campo Estado no fue actualizado, pegar de preImage
                if (!target.Contains("new_estado") && preImage != null)
                {
                    estado = preImage.GetAttributeValue<OptionSetValue>("new_estado");
                }

                // Si el estado fue actualizado, pegar del Target
                if (target.Contains("new_estado"))
                {
                    estado = target.GetAttributeValue<OptionSetValue>("new_estado");

                    if (estado != null && (estado.Value == 100000002 || estado.Value == 100000003))
                    {
                        // 100000002 = Entregado
                        // 100000003 = Cancelado
                        // Inativar registro
                        target["statecode"] = new OptionSetValue(1); // 0 = Ativo, 1 = Inativo
                        target["statuscode"] = new OptionSetValue(2); // Status Reason inativo (ajuste conforme sua configuração)
                    }
                }

                // ===============================
                //   Validação do Cliente
                // ===============================

                if (target.Contains("new_cliente") && preImage != null)
                {
                    var clienteAntes = preImage.GetAttributeValue<string>("new_cliente");
                    var clienteDespues = target.GetAttributeValue<string>("new_cliente");

                    if (clienteAntes != null && clienteDespues != null && clienteAntes != clienteDespues)
                    {
                        // Lanzar excepción si quiere cambiar el cliente
                        throw new InvalidPluginExecutionException("No es permitido alterar el cliente después de la creación del pedido.");
                    }
                }
            }
            catch (Exception ex)
            {
                tracing.Trace("Mentoria.Plugins.PluginPedidoPreUpdate: " + ex.ToString());
                throw new InvalidPluginExecutionException("Ocurrió un error en el proceso: " + ex.Message);
            }
        }
    }
}