import GLib from "gi://GLib"
import Gtk from "gi://Gtk?version=4.0"

export function CpuTempWidget() {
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