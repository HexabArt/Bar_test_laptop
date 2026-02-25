import Gtk from "gi://Gtk?version=4.0"
import { createState } from "ags"

export function MouseTracker() {
    const [pos, setPos] = createState({ x: 0, y: 0 })

    let labelRef = null

    return (
        <box
            halign="center"
            valign="center"
            canFocus={true}

            $={(self) => {
                const controller = new Gtk.EventControllerMotion()

                controller.connect("motion", (_c, x, y) => {
                    setPos({ x, y })

                    // non-reactive manual update
                    if (labelRef) {
                        labelRef.label = `x: ${pos().x}, y: ${pos().y}`
                    }
                })

                self.add_controller(controller)
            }}
        >
            <label
                $={(self) => {
                    labelRef = self
                    self.label = "Move the mouse here"
                }}
            />
        </box>
    )
}

/*
import Gtk from "gi://Gtk?version=4.0"
import { createState } from "ags"

export function HoverReveal() {
    const [hover, setHover] = createState(false)

    return (
        <box
            cssClasses={["hover-area"]}
            canFocus={true}
            widthRequest={200}
            heightRequest={40}

            $={(self) => {
                const controller = new Gtk.EventControllerMotion()

                controller.connect("enter", () => setHover(true))
                controller.connect("leave", () => setHover(false))

                self.add_controller(controller)
            }}
        >
            <label label="Hover here" />

            <revealer
                revealChild={hover}
                transitionType="slide-right"
            >
                <label label="Revealed!" />
            </revealer>
        </box>
    )
}

*/
