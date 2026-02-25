import AstalMpris from "gi://AstalMpris"
import { For, createBinding} from "ags"
import Gtk from "gi://Gtk?version=4.0"

export function MPlayer() {
    const mpris = AstalMpris.get_default()
    const players = createBinding(mpris,"players")

    return (
    <overlay hexpand vexpand>
    	
        <box 
        $type="overlay"
        halign={Gtk.Align.CENTER} //clave para centrar horizontalmente y que se vea
        valign={Gtk.Align.CENTER} //clave para centrar verticalmente y que se vea
	marginTop={118}
	>
        <image	
		file="/home/hex/proyectos/vscode/widgets/barra_v1/resources/notchiphone-scaled.svg" 
		hexpand
		vexpand
		pixelSize={500}
	/>
        </box>
	
        <box $type="overlay" halign={Gtk.Align.CENTER}>
            <For each={players}>
                {(player) => (
                    <box hexpand halign={Gtk.Align.CENTER}>
                        <button
                        onClicked={() => player.previous()}
                        visible={createBinding(player, "canGoPrevious")}
                         >
                        <image iconName="media-seek-backward-symbolic" />
                        </button>
                        <button
                            onClicked={() => player.play_pause()}
                            visible={createBinding(player, "canControl")}
                            >
                            <box>
                                <image
                                iconName="media-playback-start-symbolic"
                                visible={createBinding(
                                    player,
                                    "playbackStatus",
                                )((s) => s === AstalMpris.PlaybackStatus.PLAYING)}
                                />
                                <image
                                iconName="media-playback-pause-symbolic"
                                visible={createBinding(
                                    player,
                                    "playbackStatus",
                                )((s) => s !== AstalMpris.PlaybackStatus.PLAYING)}
                                />
                            </box>
                        </button>
                        <button
                            onClicked={() => player.next()}
                            visible={createBinding(player, "canGoNext")}
                        >
                            <image iconName="media-seek-forward-symbolic" />
                        </button>
                    </box>
                )}
            </For>
        </box>
    </overlay>
    )
}
