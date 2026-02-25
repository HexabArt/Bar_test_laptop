import app from "ags/gtk4/app"
import Astal from "gi://Astal?version=4.0"
import Gdk from "gi://Gdk?version=4.0"
import { AudioOutput, Battery, Bt, Brightness, Clock, CommandInput, Mpris, CpuTempWidget, Tray, Wireless, Workspaces, TestOverlay, TestRevealer, MPlayer, MouseTracker } from "./index"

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
	        
          <TestRevealer />
        </box>
        <box $type="center">
          <MPlayer />
        </box>
        <box $type="end">
          <Tray />
          <MouseTracker />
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
