import PinGrid from "../components/PinGrid";
import PINS_DATA from "../data/pins";

export default function Home() {
    return (
        <main className="gallery">
            <PinGrid pins={PINS_DATA} />
        </main>
    );
}
