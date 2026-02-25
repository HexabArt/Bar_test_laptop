import Gtk from "gi://Gtk?version=4.0"
import { createState } from "ags"

export function TestRevealer() {
  const [open, setOpen] = createState(false) //setOpen sirve para setear el valor, open devuelve el valor actual, false lo setea incialmente falso
	//open es accessor, setOpen es el setter

  //aqui al clickear el boton se setea el opuesto de open que es true y luego revealChild recibe true y por eso el revealer se acciona
  return (
    <box halign={Gtk.Align.CENTER} valign={Gtk.Align.CENTER}>
      <button onClicked={() => setOpen(!open())}>
        <label label="Toggle" />
      </button>

      <revealer
        transitionType={Gtk.RevealerTransitionType.SLIDE_LEFT}
        transitionDuration={300}
        revealChild={open}
      >
        <box>
          <label label="Contenido revelado" />
        </box>
      </revealer>
    </box>
  )
}
