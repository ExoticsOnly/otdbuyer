import Header from "@/components/Header"

const AboutLayout = ({ children }: { children: React.ReactNode }) => {

    return (
        <div>
            <Header
            //  style={{ maxWidth: "100% !important", padding: "0px 30px" }}
              />
            {children}
        </div>
    )
}

export default AboutLayout