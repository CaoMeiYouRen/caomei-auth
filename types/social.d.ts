export interface SocialProvider {
    name: string
    provider: string
    social?: boolean
    oauth2?: boolean
    icon?: string
    color?: string
    darkColor?: string
    anonymous?: boolean
    label?: string
    tooltip?: string
    enabled?: boolean
}
