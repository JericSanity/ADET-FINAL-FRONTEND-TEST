import { Text, TextInput, TextInputProps, View } from 'react-native'

interface InputProps extends TextInputProps {
    // Text displayed above the input field.
    label: string
}

export default function Input({ label, ...props }: InputProps) {
    return (
        <View>
            {/* Optional label, for example Name or Password. */}
            <Text>{label}</Text>
            {/* Forward all React Native input settings to TextInput. */}
            <TextInput className='h-12 border border-gray-500 px-4' {...props} />
        </View>
    )
}