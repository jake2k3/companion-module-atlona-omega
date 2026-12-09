import type ModuleInstance from '../main.js'

export async function queryInitialStatus(self: ModuleInstance): Promise<void> {
	try {
		// Query device model
		self.sendCommand('Type')
		const deviceModel = await self.waitForLine(/^(AT-.*)/i, 3000)

		// Query device firmware version
		self.sendCommand('Version')
		const deviceVersion = await self.waitForLine(/^\d+\.\d+\.\d+$/, 3000)

		// Query basic device statuses
		self.sendCommand('PWSTA')
		const queryPower = await self.waitForLine(/^(PWON|PWOFF)$/i, 3000)
		const statusPower = queryPower.trim().toUpperCase() === 'PWON' ? 'on' : 'off'

		self.sendCommand('Blink sta')
		const blinkResponse = await self.waitForLine(/^(Blink on|Blink off)$/i, 3000)
		const blink = blinkResponse.trim().toLowerCase().replace('blink ', '')

		self.sendCommand('CommaWait sta')
		const commaWaitResponse = await self.waitForLine(/^(CommaWait on|CommaWait off)$/i, 3000)
		const commaWait = commaWaitResponse.trim().toLowerCase().replace('commawait ', '')

		self.sendCommand('InputStatus')
		const inputResponse = await self.waitForLine(/^InputStatus\s*([01]{6})$/i, 3000)
		const inputMatch = inputResponse.match(/^InputStatus\s*([01]{6})$/i)
		if (!inputMatch) {
			self.log('warn', `Unexpected input status response: ${inputResponse}`)
			return
		}

		// Query USB Host Configuration
		self.sendCommand('UsbMode sta')
		const queryUsbHostLogic = await self.waitForLine(/^(UsbMode 0|UsbMode 1|UsbMode 2)$/i, 3000)
		let statusUsbHostLogic = ''
		if (queryUsbHostLogic.toLowerCase() === 'usbmode 0') {
			statusUsbHostLogic = 'follow-usb'
		} else if (queryUsbHostLogic.toLowerCase() === 'usbmode 2') {
			statusUsbHostLogic = 'follow-video'
		} else if (queryUsbHostLogic.toLowerCase() === 'usbmode 1') {
			statusUsbHostLogic = 'manual'
		} else {
			self.log('warn', `Unexpected USB Host Logic response: ${queryUsbHostLogic}`)
		}

		self.sendCommand('UsbRoute sta')
		const queryUsbHostRoute = await self.waitForLine(
			/^(UsbRoute 1|UsbRoute 2|UsbRoute 3|UsbRoute 4|UsbRoute 5|UsbRoute 6)$/i,
			3000,
		)
		let statusUsbHostRoute = ''
		if (queryUsbHostRoute.toLowerCase() === 'usbroute 1') {
			statusUsbHostRoute = '1'
		} else if (queryUsbHostRoute.toLowerCase() === 'usbroute 2') {
			statusUsbHostRoute = '2'
		} else if (queryUsbHostRoute.toLowerCase() === 'usbroute 3') {
			statusUsbHostRoute = '3'
		} else if (queryUsbHostRoute.toLowerCase() === 'usbroute 4') {
			statusUsbHostRoute = '4'
		} else if (queryUsbHostRoute.toLowerCase() === 'usbroute 5') {
			statusUsbHostRoute = '5'
		} else if (queryUsbHostRoute.toLowerCase() === 'usbroute 6') {
			statusUsbHostRoute = '6'
		} else {
			self.log('warn', `Unexpected USB Host Route response: ${queryUsbHostRoute}`)
		}

		// Query analog audio output parameters
		self.sendCommand('SetMono1 sta')
		const queryAudioOut1Mono = await self.waitForLine(/^(SetMono1 on|SetMono1 off)$/i, 3000)
		const audioOut1Mono = queryAudioOut1Mono.trim() === 'SetMono1 on' ? 'on' : 'off'
		self.sendCommand('SetMono2 sta')
		const queryAudioOut2Mono = await self.waitForLine(/^(SetMono2 on|SetMono2 off)$/i, 3000)
		const audioOut2Mono = queryAudioOut2Mono.trim() === 'SetMono2 on' ? 'on' : 'off'

		// Query device I/O routing
		const promiseRoute1 = self.waitForLine(/^x([0-6])AVx1$/i, 3000)
		const promiseRoute2 = self.waitForLine(/^x([0-6])AVx2$/i, 3000)
		self.sendCommand('Status')

		const queryRouting1 = await promiseRoute1
		const queryRouting2 = await promiseRoute2

		const routeOutputMatch1 = queryRouting1.match(/^x([0-6])AVx1$/i)
		if (!routeOutputMatch1) {
			self.log('warn', `Unexpected XY routing response: ${queryRouting1}`)
			return
		}

		const routeOutputMatch2 = queryRouting2.match(/^x([0-6])AVx2$/i)
		if (!routeOutputMatch2) {
			self.log('warn', `Unexpected XY routing response: ${queryRouting2}`)
			return
		}

		// Query RS-232 parameters for device (console) and HDBaseT ports (Input 1, Input 2, Output)
		self.sendCommand('CSpara')
		const queryCSpara = await self.waitForLine(/^CSpara\[\d{4,6},\d,\d,\d\]$/, 3000)
		const [rs232consoleBaud, rs232consoleDataBits, rs232consoleParNum, rs232consoleStopBits] = queryCSpara
			.match(/^CSpara\[(\d{4,6}),(\d),(\d),(\d)\]$/)!
			.slice(1)
			.map(Number)

		const rs232para1Promise = self.waitForLine(/^RS232para1\[\d{4,6},\d,\d,\d\]$/, 3000)
		const rs232para2Promise = self.waitForLine(/^RS232para2\[\d{4,6},\d,\d,\d\]$/, 3000)
		const rs232para3Promise = self.waitForLine(/^RS232para3\[\d{4,6},\d,\d,\d\]$/, 3000)
		self.sendCommand('RS232para')

		const [queryRS232para1, queryRS232para2, queryRS232para3] = await Promise.all([
			rs232para1Promise,
			rs232para2Promise,
			rs232para3Promise,
		])

		const [rs232port1Baud, rs232port1DataBits, rs232port1ParNum, rs232port1StopBits] = queryRS232para1
			.match(/^RS232para1\[(\d{4,6}),(\d),(\d),(\d)\]$/)!
			.slice(1)
			.map(Number)

		const [rs232port2Baud, rs232port2DataBits, rs232port2ParNum, rs232port2StopBits] = queryRS232para2
			.match(/^RS232para2\[(\d{4,6}),(\d),(\d),(\d)\]$/)!
			.slice(1)
			.map(Number)

		const [rs232port3Baud, rs232port3DataBits, rs232port3ParNum, rs232port3StopBits] = queryRS232para3
			.match(/^RS232para3\[(\d{4,6}),(\d),(\d),(\d)\]$/)!
			.slice(1)
			.map(Number)

		let rs232consoleParity: string
		if (rs232consoleParNum === 0) {
			rs232consoleParity = 'none'
		} else if (rs232consoleParNum === 1) {
			rs232consoleParity = 'odd'
		} else if (rs232consoleParNum === 2) {
			rs232consoleParity = 'even'
		} else {
			rs232consoleParity = ''
		}

		let rs232port1Parity: string
		if (rs232port1ParNum === 0) {
			rs232port1Parity = 'none'
		} else if (rs232port1ParNum === 1) {
			rs232port1Parity = 'odd'
		} else if (rs232port1ParNum === 2) {
			rs232port1Parity = 'even'
		} else {
			rs232port1Parity = ''
		}

		let rs232port2Parity: string
		if (rs232port2ParNum === 0) {
			rs232port2Parity = 'none'
		} else if (rs232port2ParNum === 1) {
			rs232port2Parity = 'odd'
		} else if (rs232port2ParNum === 2) {
			rs232port2Parity = 'even'
		} else {
			rs232port2Parity = ''
		}

		let rs232port3Parity: string
		if (rs232port3ParNum === 0) {
			rs232port3Parity = 'none'
		} else if (rs232port3ParNum === 1) {
			rs232port3Parity = 'odd'
		} else if (rs232port3ParNum === 2) {
			rs232port3Parity = 'even'
		} else {
			rs232port3Parity = ''
		}

		// Query master audio output volume and mute statuses

		self.sendCommand('VOUT1 sta')
		const queryVout1 = await self.waitForLine(/^VOUT1\s+(?:-90|-(?:[1-8][0-9]|[1-9])|(?:10|[0-9]))$/i, 3000)
		const statusAudioOutVolHDBaseT = parseInt(queryVout1.trim().split(/\s+/)[1], 10)

		self.sendCommand('VOUT2 sta')
		const queryVout2 = await self.waitForLine(/^VOUT2\s+(?:-90|-(?:[1-8][0-9]|[1-9])|(?:10|[0-9]))$/i, 3000)
		const statusAudioOutVolHDMI = parseInt(queryVout2.trim().split(/\s+/)[1], 10)

		self.sendCommand('VOUT3 sta')
		const queryVout3 = await self.waitForLine(/^VOUT3\s+(?:-90|-(?:[1-8][0-9]|[1-9])|(?:10|[0-9]))$/i, 3000)
		const statusAudioOutVolAnalog1 = parseInt(queryVout3.trim().split(/\s+/)[1], 10)

		self.sendCommand('VOUT4 sta')
		const queryVout4 = await self.waitForLine(/^VOUT4\s+(?:-90|-(?:[1-8][0-9]|[1-9])|(?:10|[0-9]))$/i, 3000)
		const statusAudioOutVolAnalog2 = parseInt(queryVout4.trim().split(/\s+/)[1], 10)

		self.sendCommand('VOUTMute1 sta')
		const queryVoutMute1 = await self.waitForLine(/^(VOUTMute1 on|VOUTMute1 off)$/i, 3000)
		const statusAudioOutMuteHDBaseT = queryVoutMute1.trim().endsWith(' on') ? true : false

		self.sendCommand('VOUTMute2 sta')
		const queryVoutMute2 = await self.waitForLine(/^(VOUTMute2 on|VOUTMute2 off)$/i, 3000)
		const statusAudioOutMuteHDMI = queryVoutMute2.trim().endsWith(' on') ? true : false

		self.sendCommand('VOUTMute3 sta')
		const queryVoutMute3 = await self.waitForLine(/^(VOUTMute3 on|VOUTMute3 off)$/i, 3000)
		const statusAudioOutMuteAnalog1 = queryVoutMute3.trim().endsWith(' on') ? true : false

		self.sendCommand('VOUTMute4 sta')
		const queryVoutMute4 = await self.waitForLine(/^(VOUTMute4 on|VOUTMute4 off)$/i, 3000)
		const statusAudioOutMuteAnalog2 = queryVoutMute4.trim().endsWith(' on') ? true : false

		// Query video output enabled status
		self.sendCommand('x1$ sta')
		const output1Response = await self.waitForLine(/^x1\$\s*(on|off)$/i, 3000)
		const output1 = output1Response.match(/^x1\$\s*(on|off)$/i)?.[1].toLowerCase() ?? 'off'

		self.sendCommand('x2$ sta')
		const output2Response = await self.waitForLine(/^x2\$\s*(on|off)$/i, 3000)
		const output2 = output2Response.match(/^x2\$\s*(on|off)$/i)?.[1].toLowerCase() ?? 'off'

		self.setVariableValues({
			deviceModel,
			deviceVersion,
			audioOut1Mono,
			audioOut2Mono,
			input1Connected: inputMatch[1].charAt(0) === '1' ? 'connected' : 'not-connected',
			input2Connected: inputMatch[1].charAt(1) === '1' ? 'connected' : 'not-connected',
			input3Connected: inputMatch[1].charAt(2) === '1' ? 'connected' : 'not-connected',
			input4Connected: inputMatch[1].charAt(3) === '1' ? 'connected' : 'not-connected',
			input5Connected: inputMatch[1].charAt(4) === '1' ? 'connected' : 'not-connected',
			input6Connected: inputMatch[1].charAt(5) === '1' ? 'connected' : 'not-connected',
			output1Enabled: output1,
			output2Enabled: output2,
			routeOutput1: routeOutputMatch1 ? routeOutputMatch1[1] : '',
			routeOutput2: routeOutputMatch2 ? routeOutputMatch2[1] : '',
			rs232consoleBaud,
			rs232consoleDataBits,
			rs232consoleParity,
			rs232consoleStopBits,
			rs232port1Baud,
			rs232port1DataBits,
			rs232port1Parity,
			rs232port1StopBits,
			rs232port2Baud,
			rs232port2DataBits,
			rs232port2Parity,
			rs232port2StopBits,
			rs232port3Baud,
			rs232port3DataBits,
			rs232port3Parity,
			rs232port3StopBits,
			statusAudioOutMuteAnalog1,
			statusAudioOutMuteAnalog2,
			statusAudioOutMuteHDBaseT,
			statusAudioOutMuteHDMI,
			statusAudioOutVolHDBaseT,
			statusAudioOutVolHDMI,
			statusAudioOutVolAnalog1,
			statusAudioOutVolAnalog2,
			statusBlink: blink,
			statusCommaWait: commaWait,
			statusPower,
			statusUsbHostLogic,
			statusUsbHostRoute,
		})

		self.log('info', 'Initial PS62 status query complete, variables updated.')
		self.checkFeedbacks('fbkInputNotConnected') /*, 'fbkRoutedOut1', 'fbkRoutedOut2', 'fbkOutputDisabled' */
	} catch (err: any) {
		self.log('error', `Failed to retrieve PS62 initial status: ${err?.message ?? err}`)
	}
}
