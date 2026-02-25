//test overlay
export function TestOverlay() {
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