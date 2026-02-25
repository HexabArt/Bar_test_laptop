import Bluetooth from "gi://AstalBluetooth"
import { For, With, createBinding } from "ags"
import Gtk from "gi://Gtk?version=4.0"
import { execAsync } from "ags/process"

export function Bt() {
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