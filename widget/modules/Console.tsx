import GLib from "gi://GLib"
import Gtk from "gi://Gtk?version=4.0"

export function CommandInput() {
  let entry: Gtk.Entry


  return (
    <entry
      $={(ref) => {entry = ref}}
      placeholderText="Run command..."
      widthRequest={200}  // ancho fijo
      canFocus={true}
      editable={true}     // editar texto y pegar
      onActivate={() => {
        const cmd = entry.text.trim()
        if (cmd !== "") { //verifica que si exista un comando para ejecutar, si no no ejecuta al dar enter
          GLib.spawn_command_line_async(cmd)  // ejecutar comando en background para no usar & disown
        }
        entry.set_text("")  // limpiar input
      }}
    />
  )
}