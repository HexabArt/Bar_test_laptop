import GLib from "gi://GLib"
import { createState } from "ags"
import { createPoll } from "ags/time"
import { execAsync } from "ags/process"

export function Brightness() {

  const [level, setLevel] = createState(0)
  const [maxValue, setMaxValue] = createState(62451)

  // Get max brightness value on init
  execAsync(["brightnessctl", "max"]).then(max => {
    setMaxValue(parseInt(max.trim()))
  }).catch(e => console.error("Failed to get max brightness:", e))

  //hey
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