import type ModuleInstance from '../main.js'
import type { CompanionFeedbackBooleanEvent, CompanionOptionValues } from '@companion-module/base'

type HexColor = string
const hexToNumber = (value: HexColor): number => Number.parseInt(value.slice(1), 16)

export type FeedbacksSchema = {
	fbkRoutedOut1: {
		type: 'boolean'
		options: { input: { input: '1' | '2' | '3' } }
	}
	fbkRoutedOut2: {
		type: 'boolean'
		options: { input: { input: '1' | '2' | '3' } }
	}
	fbkInputNotConnected: {
		type: 'boolean'
		options: { input: { input: '1' | '2' | '3' } }
	}
	fbkOutputDisabled: {
		type: 'boolean'
		options: { output: { output: '1' | '2' } }
	}
}

export function UpdateFeedbacks(self: ModuleInstance): void {
	const inputChoices = [
		{ id: '1', label: 'Input 1 (USB-C)' },
		{ id: '2', label: 'Input 2 (HDMI 2)' },
		{ id: '3', label: 'Input 3 (HDMI 3)' },
	]

	self.setFeedbackDefinitions({
		fbkRoutedOut1: {
			type: 'boolean',
			name: 'Input Routed to HDMI Output 1',
			defaultStyle: {
				bgcolor: hexToNumber('#990000'),
				color: hexToNumber('#FFFFFF'),
				text: 'Input is routed to HDMI Output 1',
				size: 'auto',
			},
			options: [{ id: 'input', type: 'dropdown', label: 'Input', default: '1', choices: inputChoices }],
			callback: (feedback: CompanionFeedbackBooleanEvent<CompanionOptionValues>) =>
				typeof feedback.options.input === 'string' && self.getVariableValue('routeOutput1') === feedback.options.input,
		},
		fbkRoutedOut2: {
			type: 'boolean',
			name: 'Input Routed to HDMI Output 2',
			defaultStyle: {
				bgcolor: hexToNumber('#000066'),
				color: hexToNumber('#FFFFFF'),
				text: 'Input is routed to HDMI Output 2',
				size: 'auto',
			},
			options: [{ id: 'input', type: 'dropdown', label: 'Input', default: '1', choices: inputChoices }],
			callback: (feedback: CompanionFeedbackBooleanEvent<CompanionOptionValues>) =>
				typeof feedback.options.input === 'string' && self.getVariableValue('routeOutput2') === feedback.options.input,
		},
		fbkInputNotConnected: {
			type: 'boolean',
			name: 'Input is Not Connected',
			defaultStyle: {
				bgcolor: hexToNumber('#242424'),
				color: hexToNumber('#B6B6B6'),
				text: 'Input is not connected',
				size: 'auto',
			},
			options: [{ id: 'input', type: 'dropdown', label: 'Input', default: '1', choices: inputChoices }],
			callback: (feedback: CompanionFeedbackBooleanEvent<CompanionOptionValues>) =>
				typeof feedback.options.input === 'string' &&
				self.getVariableValue(`input${feedback.options.input}Connected`) !== 'connected',
		},
		fbkOutputDisabled: {
			type: 'boolean',
			name: 'Output is disabled',
			defaultStyle: {
				bgcolor: hexToNumber('#242424'),
				color: hexToNumber('#B6B6B6'),
				text: 'Output is disabled.',
				size: 'auto',
			},
			options: [
				{
					id: 'output',
					type: 'dropdown',
					label: 'Output',
					default: '1',
					choices: [
						{ id: '1', label: 'HDMI Output 1' },
						{ id: '2', label: 'HDMI Output 2' },
					],
				},
			],
			callback: (feedback: CompanionFeedbackBooleanEvent<CompanionOptionValues>) =>
				typeof feedback.options.output === 'string' &&
				self.getVariableValue(`output${feedback.options.output}Enabled`) !== 'on',
		},
	})
}
