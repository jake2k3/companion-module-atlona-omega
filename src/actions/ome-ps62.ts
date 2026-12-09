import type ModuleInstance from '../main.js'
/* import type { VariablesSchema } from '../variables.js' */

export type ActionsSchema = {
	blink: { options: { mode: 'on' | 'off' | 'toggle' } }
	commaWait: { options: { mode: 'on' | 'off' | 'toggle' } }
	lock: { options: Record<string, never> }
	RS232para: {
		options: {
			port: 'C' | '1' | '2' | '3'
			baud: '2400' | '9600' | '19200' | '38400' | '57600' | '115200'
			dataBits: '7' | '8'
			parity: '0' | '1' | '2'
			stopBits: '1' | '2'
		}
	}
	RS232zone: { options: { port: 'C' | '1' | '2' | '3'; command: string; lineEnding: '\x0D' | '\x0A' | '\x0D\x0A' } }
	setMono: { options: { output: '1' | '2'; mode: 'on' | 'off' } }
	// SwitchMode: { options: { mode: 'mirror' | 'matrix' } }
	unlock: { options: Record<string, never> }
	USBHostLogic: { options: { mode: 'follow usb' | 'follow video' | 'manual' } }
	USBHostRoute: { options: { host: '1' | '2' | '3' | '4' | '5' | '6' } }
	VOUT: { options: { output: '1' | '2' | '3' | '4'; volume: number; mute: boolean } }
	xYAVxZ: { options: { input: '0' | '1' | '2' | '3' | '4' | '5' | '6'; output: '1' | '2' } }

	// The following actions are "Get Status" commands, only necessary for troubleshooting
	blink_status: { options: Record<string, never> }
	power_status: { options: Record<string, never> }
	// RS232para_status: { options: { port: 'C' | '1' | '2' | '3' } }

	/*  Advanced Actions to Implement Later...
    IPCFG       Displays IP address configuration
    IPDHCP      Turns DHCP on / off
    Mreset      Sets the unit back to default settings
    RepCmdTime  Sets how many times a display command is repeated when repeat is enabled
    RepeatCmd   Enables/disables display command repeat

*/
}

export function UpdateActions(self: ModuleInstance): void {
	self.setModelActionDefinitions<ActionsSchema>({
		blink: {
			name: 'Blink',
			description: 'Enables or disables blinking of the POWER LED indicator on the front panel.',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Mode',
					default: 'toggle',
					choices: [
						{ id: 'on', label: 'On' },
						{ id: 'off', label: 'Off' },
						{ id: 'toggle', label: 'Toggle' },
					],
				},
			],
			callback: async (action) => {
				const mode = action.options.mode
				if (mode === 'on') {
					self.log('info', 'Turning blink ON')
					self.sendCommand('Blink on')
					self.setVariableValues({ statusBlink: 'on' })
					return
				}

				if (mode === 'off') {
					self.log('info', 'Turning blink OFF')
					self.sendCommand('Blink off')
					self.setVariableValues({ statusBlink: 'off' })
					return
				}

				self.log('info', 'Querying device for blink status')
				self.sendCommand('Blink sta')

				const line = await (self as any).waitForLine(/^(Blink on|Blink off)$/i, 3000)
				const status = line.trim()

				if (status === 'Blink on') {
					self.log('info', 'Blink is ON, turning OFF')
					self.sendCommand('Blink off')
					self.setVariableValues({ statusBlink: 'off' })
				} else if (status === 'Blink off') {
					self.log('info', 'Blink is OFF, turning ON')
					self.sendCommand('Blink on')
					self.setVariableValues({ statusBlink: 'on' })
				} else {
					self.log('warn', `Unexpected blink response: ${line}`)
				}
			},
		},

		blink_status: {
			name: 'Get Blink Status',
			sortName: 'zzz Get Blink Status',
			description: 'Displays the status of the blink function',
			options: [],
			callback: async () => {
				try {
					self.log('info', 'Querying device for blink status')
					self.sendCommand('Blink sta')

					const line = await (self as any).waitForLine(/^(Blink on|Blink off)$/i, 3000)
					const status = line.trim()

					if (status === 'Blink on') {
						self.log('info', 'Blink status is ON.')
						self.setVariableValues({ statusBlink: 'on' })
					} else if (status === 'Blink off') {
						self.log('info', 'Blink status is OFF.')
						self.setVariableValues({ statusBlink: 'off' })
					} else {
						self.log('warn', `Unexpected blink response: ${line}`)
					}
				} catch (err: any) {
					self.log('error', `Failed to retrieve blink status: ${err?.message ?? err}`)
				}
			},
		},

		commaWait: {
			name: 'External Device: CommaWait',
			description:
				'Enable/Disable a comma adding a 5 second delay between commands sending to an external device. Default is on.',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Mode',
					default: 'toggle',
					choices: [
						{ id: 'on', label: 'On' },
						{ id: 'off', label: 'Off' },
						{ id: 'toggle', label: 'Toggle' },
					],
				},
			],
			callback: async (action) => {
				const mode = action.options.mode
				if (mode === 'on') {
					self.log('info', 'Turning CommaWait ON')
					self.sendCommand('CommaWait on')
					self.setVariableValues({ statusCommaWait: 'on' })
					return
				}

				if (mode === 'off') {
					self.log('info', 'Turning CommaWait OFF')
					self.sendCommand('CommaWait off')
					self.setVariableValues({ statusCommaWait: 'off' })
					return
				}

				self.log('info', 'Querying device for CommaWait status')
				self.sendCommand('CommaWait sta')

				const line = await (self as any).waitForLine(/^(CommaWait on|CommaWait off)$/i, 3000)
				const status = line.trim()

				if (status === 'CommaWait on') {
					self.log('info', 'CommaWait is ON, turning OFF')
					self.sendCommand('CommaWait off')
					self.setVariableValues({ statusCommaWait: 'off' })
				} else if (status === 'CommaWait off') {
					self.log('info', 'CommaWait is OFF, turning ON')
					self.sendCommand('CommaWait on')
					self.setVariableValues({ statusCommaWait: 'on' })
				} else {
					self.log('warn', `Unexpected CommaWait response: ${line}`)
				}
			},
		},

		lock: {
			name: 'Front Panel Lock',
			description: 'Locks the buttons on the front panel of the unit',
			options: [],
			callback: async () => {
				try {
					self.sendCommand('Lock')
					self.log('info', 'Front panel buttons locked')
				} catch (err: any) {
					self.log('error', `Failed to lock front panel buttons: ${err?.message ?? err}`)
				}
			},
		},

		power_status: {
			name: 'Get Power Status',
			sortName: 'zzz Get Power Status',
			description: 'Displays the power state of the unit',
			options: [],
			callback: async () => {
				try {
					self.log('info', 'Querying device for power status')
					self.sendCommand('PWSTA')

					const line = await (self as any).waitForLine(/^(PWON|PWOFF)$/i, 3000)
					const status = line.trim().toUpperCase()

					if (status === 'PWON') {
						self.log('info', 'Power status: ON')
						self.setVariableValues({ statusPower: 'on' })
					} else if (status === 'PWOFF') {
						self.log('info', 'Power status: OFF')
						self.setVariableValues({ statusPower: 'off' })
					} else {
						self.log('warn', `Unexpected power response: ${line}`)
					}
				} catch (err: any) {
					self.log('error', `Failed to retrieve power status: ${err?.message ?? err}`)
				}
			},
		},

		RS232para: {
			name: 'Set RS-232 Parameter Settings',
			description: 'Set the RS-232 baud rate, data bits, parity, and stop bit parameters.',
			options: [
				{
					id: 'port',
					type: 'dropdown',
					label: 'Port',
					choices: [
						{ id: 'C', label: 'Console' },
						{ id: '1', label: 'HDBaseT Input 1' },
						{ id: '2', label: 'HDBaseT Input 2' },
						{ id: '3', label: 'HDBaseT Output' },
					],
					default: '3',
				},
				{
					id: 'baud',
					type: 'dropdown',
					label: 'Baud Rate',
					choices: [
						{ id: '2400', label: '2400' },
						{ id: '9600', label: '9600' },
						{ id: '19200', label: '19200' },
						{ id: '38400', label: '38400' },
						{ id: '57600', label: '57600' },
						{ id: '115200', label: '115200' },
					],
					default: '9600',
				},
				{
					id: 'dataBits',
					type: 'dropdown',
					label: 'Data Bits',
					choices: [
						{ id: '7', label: '7' },
						{ id: '8', label: '8' },
					],
					default: '8',
				},
				{
					id: 'parity',
					type: 'dropdown',
					label: 'Parity',
					choices: [
						{ id: '0', label: 'None' },
						{ id: '1', label: 'Odd' },
						{ id: '2', label: 'Even' },
					],
					default: '0',
				},
				{
					id: 'stopBits',
					type: 'dropdown',
					label: 'Stop Bits',
					choices: [
						{ id: '1', label: '1' },
						{ id: '2', label: '2' },
					],
					default: '1',
				},
			],
			callback: async (action) => {
				try {
					const port = action.options.port
					const portLabel: Record<string, string> = {
						C: 'Console',
						'1': 'HDBaseT Input 1',
						'2': 'HDBaseT Input 2',
						'3': 'HDBaseT Output',
					}
					const baud = action.options.baud
					const dataBits = action.options.dataBits
					const parity = action.options.parity
					const parityId = action.options.parity
					const parityLabel: Record<string, string> = {
						'0': 'None',
						'1': 'Odd',
						'2': 'Even',
					}
					const stopBits = action.options.stopBits
					self.log(
						'info',
						`Setting RS-232 parameters for ${portLabel[port] ?? port}: Baud Rate to ${baud}, Data Bits to ${dataBits}, Parity to ${parityLabel[parityId] ?? parityId}, Stop Bits to ${stopBits}`,
					)
					if (port === 'C') {
						self.sendCommand(`CSpara[${baud},${dataBits},${parity},${stopBits}]`)
					} else {
						self.sendCommand(`RS232para${port}[${baud},${dataBits},${parity},${stopBits}]`)
					}
				} catch (err: any) {
					self.log('error', `Failed to set RS-232 parameters: ${err?.message ?? err}`)
				}
			},
		},

		/* RS232para_status: {
			name: 'Get RS-232 Parameter Status',
			sortName: 'zzz Get RS-232 Parameter Status',
			description: 'Displays the RS-232 parameters for the HDBaseT Output',
			options: [
				{
					id: 'port',
					type: 'dropdown',
					label: 'Port',
					choices: [
						{ id: 'C', label: 'Console' },
						{ id: '1', label: 'HDBaseT Input 1' },
						{ id: '2', label: 'HDBaseT Input 2' },
						{ id: '3', label: 'HDBaseT Output' },
					],
					default: '3',
				},
			],
			callback: async (action) => {
				try {
					const port = action.options.port
					self.log('info', `Querying RS-232 parameters for ${port === 'C' ? 'Console' : `HDBaseT port ${port}`}`)
					const controller = new AbortController()
					const responsePromise = self.waitForLine(/^(?:RS232para|CSpara)\[[^\]\r\n]*\]$/i, 3000, controller.signal)
					const command = port === 'C' ? 'CSpara' : `RS232para`
					if (!self.sendCommand(command)) {
						controller.abort()
						try {
							await responsePromise
						} catch (error) {
							if (!(error instanceof Error) || error.name !== 'AbortError') throw error
						}
						return
					}

					const line = await responsePromise
					const match = line.match(/^(RS232para|CSpara)\[\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\]$/i)
					if (!match) {
						self.log('warn', `Unexpected RS-232 parameter response: ${line}`)
						return
					}

					const isConsoleResponse = match[1].toLowerCase() === 'cspara'
					if ((port === 'C') !== isConsoleResponse) {
						self.log('warn', `RS-232 parameter response did not match requested port ${port}: ${line}`)
						return
					}

					const responsePort = isConsoleResponse ? 'C' : port
					const variablePrefix = responsePort === 'C' ? 'rs232console' : `rs232port${responsePort}`
					self.setVariableValues({
						[`${variablePrefix}Baud`]: match[2],
						[`${variablePrefix}DataBits`]: match[3],
						[`${variablePrefix}Parity`]: match[4],
						[`${variablePrefix}StopBits`]: match[5],
					})
				} catch (err: any) {
					self.log('error', `Failed to retrieve RS-232 parameters: ${err?.message ?? err}`)
				}
			},
		}, */

		RS232zone: {
			name: 'Send RS-232 Command',
			description: 'Sends an RS-232 Command to one of the HDBaseT Remote Connections.',
			options: [
				{
					id: 'port',
					type: 'dropdown',
					label: 'HDBaseT Port',
					choices: [
						{ id: 'C', label: 'Console' },
						{ id: '1', label: 'Input 1' },
						{ id: '2', label: 'Input 2' },
						{ id: '3', label: 'Output 1' },
					],
					default: '3',
				},
				{
					id: 'command',
					type: 'textinput',
					label: 'Command',
					default: '',
				},
				{
					id: 'lineEnding',
					type: 'dropdown',
					label: 'Line Ending',
					choices: [
						{ id: '\x0D', label: 'CR' },
						{ id: '\x0A', label: 'LF' },
						{ id: '\x0D\x0A', label: 'CR+LF' },
					],
					default: '\x0D',
				},
			],
			callback: async (action) => {
				try {
					const cmd = action.options.command
					const eol = action.options.lineEnding
					const port = action.options.port
					if (port !== 'C') {
						self.log('info', `Sending RS-232 Command [${cmd}] to Port ${port}`)
						self.sendCommand(`RS232zone${port}[${cmd}${eol}]`)
					} else {
						self.log('info', `Sending RS-232 Command [${cmd}] to Console`)
						self.sendCommand(`CSzone[${cmd}${eol}]`)
					}
				} catch (err: any) {
					self.log('error', `Failed to send RS-232 command: ${err?.message ?? err}`)
				}
			},
		},

		unlock: {
			name: 'Front Panel Unlock',
			description: 'Unlocks the buttons on the front panel of the unit',
			options: [],
			callback: async () => {
				try {
					self.sendCommand('Unlock')
					self.log('info', 'Front panel buttons unlocked')
				} catch (err: any) {
					self.log('error', `Failed to unlock front panel buttons: ${err?.message ?? err}`)
				}
			},
		},

		setMono: {
			name: 'Set Analog Audio Output DownMix to Mono',
			description: 'DownMix the analog audio output to mono.',
			options: [
				{
					id: 'output',
					type: 'dropdown',
					label: 'Output',
					default: '1',
					choices: [
						{ id: '1', label: 'Analog Audio Out 1' },
						{ id: '2', label: 'Analog Audio Out 2' },
					],
				},
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Mode',
					default: 'on',
					choices: [
						{ id: 'on', label: 'Mono' },
						{ id: 'off', label: 'Stereo' },
					],
				},
			],
			callback: async (action) => {
				try {
					const output = action.options.output
					const mode = action.options.mode

					self.log('info', `Audio Output ${output} set to ${mode}`)
					self.sendCommand(`SetMono${output} ${mode}`)
				} catch (err: any) {
					self.log('error', `Failed to set audio output mono: ${err?.message ?? err}`)
				}
			},
		},

		USBHostLogic: {
			name: 'USB Host Mode',
			description: 'Sets the USB Host for the unit.',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Mode',
					default: 'follow usb',
					choices: [
						{ id: 'follow usb', label: 'Follow USB' },
						{ id: 'follow video', label: 'Follow Video' },
						{ id: 'manual', label: 'Manual (See "USB Route" Action)' },
					],
				},
			],
			callback: async (action) => {
				const mode = action.options.mode
				if (mode === 'follow usb') {
					self.log('info', 'USB Host set to Follow USB')
					self.sendCommand('UsbMode 0')
					self.setVariableValues({ statusUsbHostLogic: 'follow-usb' })
					return
				}

				if (mode === 'follow video') {
					self.log('info', 'USB mode set to Follow Video')
					self.sendCommand('UsbMode 2')
					self.setVariableValues({ statusUsbHostLogic: 'follow-video' })
					return
				}

				if (mode === 'manual') {
					self.log('info', 'USB mode set to Manual')
					self.sendCommand('UsbMode 1')
					self.setVariableValues({ statusUsbHostLogic: 'manual' })
					return
				}
			},
		},

		USBHostRoute: {
			name: 'USB Host Route',
			description: 'Sets the routing state of the USB host.',
			options: [
				{
					id: 'host',
					type: 'dropdown',
					label: 'Host',
					default: '1',
					choices: [
						{ id: '1', label: 'USB Host 1' },
						{ id: '2', label: 'USB Host 2' },
						{ id: '3', label: 'HDBaseT Output' },
						{ id: '4', label: 'USB-C Port' },
						{ id: '5', label: 'HDBaseT Input 1' },
						{ id: '6', label: 'HDBaseT Input 2' },
					],
				},
			],
			callback: async (action) => {
				try {
					const host = action.options.host
					if (host === '1') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 1|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 1')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to USB Host 1')
						self.setVariableValues({ statusUsbHostRoute: '1' })
						return
					}

					if (host === '2') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 2|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 2')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to USB Host 2')
						self.setVariableValues({ statusUsbHostRoute: '2' })
						return
					}

					if (host === '3') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 3|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 3')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to Remote USB Host connected to HDBaseT Output')
						self.setVariableValues({ statusUsbHostRoute: '3' })
						return
					}

					if (host === '4') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 4|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 4')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to USB-C port')
						self.setVariableValues({ statusUsbHostRoute: '4' })
						return
					}

					if (host === '5') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 5|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 5')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to Remote USB Host connected to HDBaseT Input 1')
						self.setVariableValues({ statusUsbHostRoute: '5' })
						return
					}

					if (host === '6') {
						const usbHostRouteResponse = self.waitForLine(
							/^(UsbRoute 6|Connected Cat device does not support USB\.)$/i,
							3000,
						)
						self.sendCommand('UsbRoute 6')
						if ((await usbHostRouteResponse).toLowerCase() === 'connected cat device does not support usb.') {
							self.log('warn', 'Remote HDBaseT connection does not support USB')
							return
						}
						self.log('info', 'USB Host route set to Remote USB Host connected to HDBaseT Input 2')
						self.setVariableValues({ statusUsbHostRoute: '6' })
						return
					}
				} catch (err: any) {
					self.log('error', `Failed to set USB Host route: ${err?.message ?? err}`)
				}
			},
		},

		VOUT: {
			name: 'HDBaseT/HDMI/Analog Audio Output Settings',
			description: 'Sets the master output volume and mutes of the audio outputs.',
			options: [
				{
					id: 'output',
					type: 'dropdown',
					label: 'Output',
					default: '1',
					choices: [
						{ id: '1', label: 'HDBaseT Audio Out' },
						{ id: '2', label: 'HDMI Audio Out' },
						{ id: '3', label: 'Analog Audio Out 1' },
						{ id: '4', label: 'Analog Audio Out 2' },
					],
				},
				{
					id: 'volume',
					type: 'number',
					label: 'Master Volume',
					default: 0,
					min: -90,
					max: 10,
					range: true,
				},
				{
					id: 'mute',
					type: 'checkbox',
					label: 'Mute',
					default: false,
				},
			],
			callback: async (action) => {
				try {
					const output = action.options.output
					const volume = action.options.volume
					const mute = action.options.mute
					const names: Record<string, string> = {
						'1': 'HDBaseT',
						'2': 'HDMI',
						'3': 'Analog Audio 1',
						'4': 'Analog Audio 2',
					}

					self.log('info', `Output ${output} (${names[output]}) set to ${volume}`)
					self.sendCommand(`VOUT${output} ${volume}`)
					self.sendCommand(`VOUTMute${output} ${mute ? 'on' : 'off'}`)

					if (output === '1') self.setVariableValues({ statusAudioOutMuteHDBaseT: mute })
					else if (output === '2') self.setVariableValues({ statusAudioOutMuteHDMI: mute })
					else if (output === '3') self.setVariableValues({ statusAudioOutMuteAnalog1: mute })
					else if (output === '4') self.setVariableValues({ statusAudioOutMuteAnalog2: mute })
					else self.log('warn', `Unknown output ${output}, cannot set variable value.`)
				} catch (err: any) {
					self.log('error', `Failed to set audio output volume: ${err?.message ?? err}`)
				}
			},
		},
		xYAVxZ: {
			name: 'XY Routing',
			description: 'Sets which input (1-6) is patched to which output (1-2).',
			options: [
				{
					id: 'input',
					type: 'dropdown',
					label: 'Input',
					default: '1',
					choices: [
						{ id: '0', label: 'A/V Mute' },
						{ id: '1', label: '1- HDBaseT In 1' },
						{ id: '2', label: '2- HDBaseT In 2' },
						{ id: '3', label: '3 - HDMI 3' },
						{ id: '4', label: '4 - HDMI 4' },
						{ id: '5', label: '5 - HDMI 5' },
						{ id: '6', label: '6 - USB-C' },
					],
				},
				{
					id: 'output',
					type: 'dropdown',
					label: 'Output',
					default: '1',
					choices: [
						{ id: '1', label: 'HDBaseT Out 1' },
						{ id: '2', label: 'HDMI Out 2' },
					],
				},
			],
			callback: async (action) => {
				try {
					const input = action.options.input
					const output = action.options.output
					const names: Record<string, string> = {
						'0': 'A/V Mute',
						'1': 'HDBaseT In 1',
						'2': 'HDBaseT In 2',
						'3': 'HDMI 3',
						'4': 'HDMI 4',
						'5': 'HDMI 5',
						'6': 'USB-C',
					}

					if (!/^[1-4]$/.test(input) || !/^[1-2]$/.test(output)) {
						self.log('warn', `Invalid input/output selection: ${input}/${output}`)
						return
					}

					self.log('info', `Routing Input ${input} (${names[input]}) to Output ${output}`)
					self.sendCommand(`x${input}AVx${output}`)
				} catch (err: any) {
					self.log('error', `Failed to set routing: ${err?.message ?? err}`)
				}
			},
		},
	})
}
