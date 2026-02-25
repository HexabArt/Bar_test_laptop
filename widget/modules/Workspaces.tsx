import AstalHyprland from "gi://AstalHyprland"
import { For, createBinding } from "ags"
import Gtk from "gi://Gtk?version=4.0"

export function Workspaces() {
  const hypr = AstalHyprland.get_default()

  // Binding reactivo del workspace activo
  const active = createBinding(hypr, "focusedWorkspace")

  // Función para ordenar los workspaces por id
  const sorted = (arr: Array<any>) => arr.slice().sort((a, b) => a.id - b.id)

  // Binding reactivo de la lista de workspaces ordenados
  const orderedWorkspaces = createBinding(hypr, "workspaces")(sorted)

  return (
   <menubutton>
    <box
      spacing={8}
      orientation={Gtk.Orientation.HORIZONTAL}
    >
      <For each={orderedWorkspaces}>
        {(ws) => {

          return (
            <box cssClasses={active((activeWs) => //activeWs recibe el {} de active y ws recibe uno a uno los {} de orderedWorkspaces
              activeWs?.id === ws.id
                ? ["focused-wp"]
                : ["grey-box"]
            )}>

              <label label={active((activeWs) =>
                activeWs?.id === ws.id
                  ? `${ws.id}`
                  : "·"
              )}/>
            </box>
          )
        }}
      </For>
    </box>
   </menubutton> 
  )
}

/*function ActiveWorkspaceTest() {
  const hypr = AstalHyprland.get_default()

  const active = createBinding(hypr, "focusedWorkspace")

El binding reactivo se debe conectar a una propiedad visual del widget, en este caso a label para que label se vuelva reactivo,
el resultado de active es un objeto {} con propiedades {id: , name:, clients:}, este se pasa a la funcion (ws) => y como ws adquiere
el objeto {} podemos ver sus propiedades ws.id, ws.name, ws.clients y usar sus valores ${ws.id}

  return (
    <box>
      <label
        label={active((ws) => `Active ID: ${ws?.id ?? "N/A"}`)} //?? si el lado izquierdo es null o undefined usa "N/A"
      />
    </box>
  )
}
  */