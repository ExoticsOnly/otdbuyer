import Footer from "@/components/Footer"
import Header from "@/components/Header"

const DealerBenefitsLayout = ({ children }: { children: React.ReactNode }) => {

    return (
        <div>
            <Header/>
            {children}
        <Footer />

        </div>
    )
}

export default DealerBenefitsLayout