import Gtk from "gi://Gtk?version=4.0"
import AstalWp from "gi://AstalWp"
import { createState, createBinding } from "ags"

export function AudioOutput() {
    const { defaultSpeaker: speaker } = AstalWp.get_default()!

    // hover state
    const [hover, setHover] = createState(false)

    return (
        <box
            canFocus={true}
            cssClasses={["audio-hover-area"]}

            $={(self) => {
                const controller = new Gtk.EventControllerMotion()

                controller.connect("enter", () => setHover(true))
                controller.connect("leave", () => setHover(false))

                self.add_controller(controller)
            }}
        >
            {/* Always visible icon */}
            <image iconName={createBinding(speaker, "volumeIcon")} />

            {/* Revealed only when hovering */}
            <revealer
                revealChild={hover}
                transitionType={Gtk.RevealerTransitionType.SLIDE_DOWN}
                transitionDuration={250}
            >
                <box cssClasses={["audio-slider-box"]}>
                    <slider
                        widthRequest={260}
                        onChangeValue={({ value }) => speaker.set_volume(value)}
                        value={createBinding(speaker, "volume")}
                    />
                </box>
            </revealer>
        </box>
    )
}

