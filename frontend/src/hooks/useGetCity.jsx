import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import axios from 'axios'
import { setAddress, setCity, setLocationStatus, setState } from '../redux/userSlice'

function useGetCity() {
    const dispatch = useDispatch()
    const apiKey = import.meta.env.VITE_GEOAPIKEY?.trim()

    useEffect(() => {
        let cancelled = false
        const setStatus = (status) => {
            if (!cancelled) dispatch(setLocationStatus(status))
        }

        if (!navigator.geolocation) {
            setStatus('unsupported')
            return () => { cancelled = true }
        }

        if (!apiKey) {
            console.error('Location lookup needs VITE_GEOAPIKEY in the frontend deployment environment.')
            setStatus('missing-api-key')
            return () => { cancelled = true }
        }

        setStatus('loading')

        const handlePosition = async ({ coords }) => {
            try {
                const { data } = await axios.get('https://api.geoapify.com/v1/geocode/reverse', {
                    params: {
                        lat: coords.latitude,
                        lon: coords.longitude,
                        format: 'json',
                        apiKey
                    },
                    timeout: 10000
                })
                const location = data?.results?.[0]

                if (!location) throw new Error('Reverse geocoding returned no address.')

                if (cancelled) return
                dispatch(setCity(location.city || location.town || location.village || location.municipality || ''))
                dispatch(setState(location.state || ''))
                dispatch(setAddress(location.address_line2 || location.address_line1 || ''))
                setStatus('ready')
            } catch (error) {
                console.error('Could not convert browser coordinates to a city:', error.response?.data || error)
                setStatus('unavailable')
            }
        }

        const handleLocationError = (error) => {
            console.warn('Browser location lookup failed:', error.message)
            setStatus(error.code === 1 ? 'permission-denied' : 'unavailable')
        }

        navigator.geolocation.getCurrentPosition(handlePosition, handleLocationError, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000
        })

        return () => { cancelled = true }
    }, [dispatch, apiKey])
}

export default useGetCity
