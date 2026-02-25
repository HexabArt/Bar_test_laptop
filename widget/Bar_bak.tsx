import app from "ags/gtk4/app"
import GLib from "gi://GLib"
import Astal from "gi://Astal?version=4.0"
import Gtk from "gi://Gtk?version=4.0"
import Gdk from "gi://Gdk?version=4.0"
import AstalBattery from "gi://AstalBattery"
import AstalPowerProfiles from "gi://AstalPowerProfiles"
import AstalWp from "gi://AstalWp"
import AstalNetwork from "gi://AstalNetwork"
import Bluetooth from "gi://AstalBluetooth"
import AstalTray from "gi://AstalTray"
import AstalMpris from "gi://AstalMpris"
import AstalApps from "gi://AstalApps"
import { For, With, createBinding, onCleanup } from "ags"
import { createPoll } from "ags/time"
import { execAsync } from "ags/process"
import { createState } from "ags"

import AstalHyprland from "gi://AstalHyprland"

function Mpris() {
  const mpris = AstalMpris.get_default()
  const apps = new AstalApps.Apps()
  const players = createBinding(mpris,"players")

  return (
    <menubutton>
      <box>
        <For each={players}>
          {(player) => {
            const [app] = apps.exact_query(player.entry)
            return <image visible={!!app.iconName} iconName={app?.iconName} />
          }}
        </For>
      </box>
      <popover>
        <box spacing={4} orientation={Gtk.Orientation.VERTICAL}>
          <For each={players}>
            {(player) => (
              <box spacing={4} widthRequest={200}>
                <box overflow={Gtk.Overflow.HIDDEN} css="border-radius: 8px;">
                  <image
                    pixelSize={64}
                    file={createBinding(player, "coverArt")}
                  />
                </box>
                <box
                  valign={Gtk.Align.CENTER}
                  orientation={Gtk.Orientation.VERTICAL}
                >
                  <label xalign={0} label={createBinding(player, "title")} />
                  <label xalign={0} label={createBinding(player, "artist")} />
                </box>
                <box hexpand halign={Gtk.Align.END}>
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
              </box>
            )}
          </For>
        </box>
      </popover>
    </menubutton>
  )
}

function Tray() {
  const tray = AstalTray.get_default()
  const items = createBinding(tray, "items")

  const init = (btn: Gtk.MenuButton, item: AstalTray.TrayItem) => {
    btn.menuModel = item.menuModel
    btn.insert_action_group("dbusmenu", item.actionGroup)
    item.connect("notify::action-group", () => {
      btn.insert_action_group("dbusmenu", item.actionGroup)
    })
  }

  return (
    <box>
      <For each={items}>
        {(item) => (
          <menubutton $={(self) => init(self, item)}>
            <image gicon={createBinding(item, "gicon")} />
          </menubutton>
        )}
      </For>
    </box>
  )
}

function Wireless() {
  const network = AstalNetwork.get_default()
  const wifi = createBinding(network, "wifi")

  const sorted = (arr: Array<AstalNetwork.AccessPoint>) => {
    return arr.filter((ap) => !!ap.ssid).sort((a, b) => b.strength - a.strength)
  }

  async function connect(ap: AstalNetwork.AccessPoint) {
    // connecting to ap is not yet supported
    // https://github.com/Aylur/astal/pull/13
    try {
      await execAsync(`nmcli d wifi connect ${ap.bssid}`)
    } catch (error) {
      // you can implement a popup asking for password here
      console.error(error)
    }
  }

  return (
    <box visible={wifi(Boolean)}>
      <With value={wifi}>
        {(wifi) =>
          wifi && (
            <menubutton>
              <image iconName={createBinding(wifi, "iconName")} />
              <popover>
                <box orientation={Gtk.Orientation.VERTICAL}>
                  <For each={createBinding(wifi, "accessPoints")(sorted)}>
                    {(ap: AstalNetwork.AccessPoint) => (
                      <button onClicked={() => connect(ap)}>
                        <box spacing={4}>
                          <image iconName={createBinding(ap, "iconName")} />
                          <label label={createBinding(ap, "ssid")} />
                          <image
                            iconName="object-select-symbolic"
                            visible={createBinding(
                              wifi,
                              "activeAccessPoint",
                            )((active) => active === ap)}
                          />
                        </box>
                      </button>
                    )}
                  </For>
                </box>
              </popover>
            </menubutton>
          )
        }
      </With>
    </box>
  )
}

function Bt() {
  const bluetooth = Bluetooth.get_default()
  const devices = createBinding(bluetooth, "devices")
  const powered = createBinding(bluetooth, "isPowered")

  const sorted = (arr: Array<Bluetooth.Device>) => {
    return arr
      .filter((d) => !!d.alias)
      .sort((a, b) => Number(b.connected) - Number(a.connected))
  }

  async function toggle(device: Bluetooth.Device) {
    try {
      if (device.connected)
        await execAsync(`bluetoothctl disconnect ${device.address}`)
      else
        await execAsync(`bluetoothctl connect ${device.address}`)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <box visible={powered(Boolean)}>
      <With value={powered}>
        {(powered) =>
          powered && (
            <menubutton>
              <image         iconName={createBinding(bluetooth, "isPowered").as(enabled =>
          enabled ? "bluetooth-active-symbolic"
                  : "bluetooth-disabled-symbolic"
        )} />
              <popover>
                <box orientation={Gtk.Orientation.VERTICAL}>
                  <For each={devices(sorted)}>
                    {(device: Bluetooth.Device) => (
                      <button onClicked={() => toggle(device)}>
                        <box spacing={4}>
                          <image iconName={createBinding(device, "icon")} />
                          <label label={createBinding(device, "alias")} />
                          <image
                            iconName="object-select-symbolic"
                            visible={createBinding(
                              device,
                              "connected",
                            )}
                          />
                        </box>
                      </button>
                    )}
                  </For>
                </box>
              </popover>
            </menubutton>
          )
        }
      </With>
    </box>
  )
}

function AudioOutput() {
  const { defaultSpeaker: speaker } = AstalWp.get_default()!

  return (
    <menubutton>
      <image iconName={createBinding(speaker, "volumeIcon")} />
      <popover>
        <box>
          <slider
            widthRequest={260}
            onChangeValue={({ value }) => speaker.set_volume(value)}
            value={createBinding(speaker, "volume")}
          />
        </box>
      </popover>
    </menubutton>
  )
}

function Brightness() {

  const [level, setLevel] = createState(0)
  const [maxValue, setMaxValue] = createState(62451)

  // Get max brightness value on init
  execAsync(["brightnessctl", "max"]).then(max => {
    setMaxValue(parseInt(max.trim()))
  }).catch(e => console.error("Failed to get max brightness:", e))

  // Get current brightness level and normalize it (0-1)
  createPoll(0, 100, async () => { //100 es la frecuencia de actualización en ms
    try {
      const current = await execAsync(["brightnessctl", "get"])
      const normalizedValue = parseInt(current.trim()) / maxValue()
      setLevel(normalizedValue)
      return normalizedValue
    } catch (e) {
      console.error("Failed to get brightness:", e)
      return 0
    }
  })

  const changeBrightness = (value: number) => {
    // Convert normalized value (0-1) to absolute value
    const absoluteValue = Math.round(value * maxValue())
    GLib.spawn_command_line_async(`brightnessctl set ${absoluteValue}`)
    setLevel(value)
  }
//la ruta absoluta al archivo de imagen svg ocupa el archivo tal cual, con colores y todo
  //si la ruta es con iconname, el icono se vuelve monocromatico y adopta los colores del css
  return (
    <menubutton>
      <image file="/home/hex/proyectos/vscode/widgets/barra_v1/icons/hicolor/scalable/actions/icono-symbolic.svg" />
      <popover>
        <box>
          <slider
            widthRequest={260}
            value={level}
            onChangeValue={({ value }) => changeBrightness(value)}
          />
        </box>
      </popover>
    </menubutton>
  )
}




function Battery() {
  const battery = AstalBattery.get_default()
  const powerprofiles = AstalPowerProfiles.get_default()

  const percent = createBinding(
    battery,
    "percentage",
  )((p) => `${Math.floor(p * 100)}%`)

  const setProfile = (profile: string) => {
    powerprofiles.set_active_profile(profile)
  }

  return (
    <menubutton visible={createBinding(battery, "isPresent")}>
      <box>
        <image iconName={createBinding(battery, "iconName")} />
        <label label={percent} />
      </box>
      <popover>
        <box orientation={Gtk.Orientation.VERTICAL}>
          {powerprofiles.get_profiles().map(({ profile }) => (
            <button onClicked={() => setProfile(profile)}>
              <label label={profile} xalign={0} />
            </button>
          ))}
        </box>
      </popover>
    </menubutton>
  )
}

function Clock({ format = "%H:%M" }) {
  const time = createPoll("", 1000, () => {
    return GLib.DateTime.new_now_local().format(format)!
  })

  return (
    <menubutton>
      <label label={time} />
      <popover>
        <Gtk.Calendar />
      </popover>
    </menubutton>
  )
}

function Workspaces() {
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

function CommandInput() {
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



function CpuTempWidget() {
  let label: Gtk.Label

  const getCpuTemp = (): string => {
    try {
      const [ok, out] = GLib.spawn_command_line_sync(
        `bash -c "cat /sys/class/hwmon/hwmon*/temp1_input 2>/dev/null | head -n1"`
      )

      //nvidia temperature
// const [ok, out] = GLib.spawn_command_line_sync(
//   `nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`
// )

      if (!ok || !out) return "?"

      const raw = new TextDecoder().decode(out).trim()
      const tempC = (parseInt(raw) / 1000).toFixed(1)

      return tempC
    } catch {
      return "?"
    }
  }

  const update = () => {
    const cpu = getCpuTemp()
    label.set_label(`CPU ${cpu}°C`)
  }

  return (
    <menubutton>
    <label
      $={(self) => {
        label = self
        update()

        GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 5, () => {
          update()
          return true
        })
      }}
    />
    </menubutton>
  )
}

//test overlay
function SquareLabel() {
  return (
<overlay>
  <image $type="overlay" file="/home/hex/proyectos/vscode/widgets/barra_v1/icons/hicolor/scalable/actions/icono-symbolic.svg" pixelSize={32}/>
  <label $type="overlay" label="Test" />
  <menubutton $type="overlay">
    <image iconName="system-run-symbolic" />
    <popover>
      <box>
        <label label="Hello from the overlay!" />
      </box>
    </popover>
  </menubutton>
</overlay>
  )
}

export default function Bar({ gdkmonitor }: { gdkmonitor: Gdk.Monitor }) {
  let win: Astal.Window
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

  return (
    <window
      $={(self) => (win = self)}
      visible
      name="bar"
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      keymode={Astal.Keymode.ON_DEMAND}  //clave para que los hijos puedan obtener focus como la mini terminal
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
      <centerbox>
        <box $type="start">
          <Clock />
           <box widthRequest={20} /> 
          <Workspaces />
          <CommandInput />
	  <SquareLabel />
        </box>
        <box $type="center">
          <Mpris />
        </box>
        <box $type="end">
          <Tray />
          <CpuTempWidget/>
          <Bt/>
          <Wireless />
          <AudioOutput />
          <Brightness/>
          <Battery />
        </box>
      </centerbox>
    </window>
  )
}
