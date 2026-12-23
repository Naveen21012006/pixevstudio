// The words at the top of the page. They are built into index.html as well (see
// FirstScreen.jsx), so nothing in here may need a browser.
export default function HeroWords({ contact = '#contact' }) {
  return (
    <>
      <h1 className="lockup">
        <span className="lockup-wall">On the wall.</span>
        <span className="lockup-web">On the web.</span>
      </h1>
      <p className="mt-7 max-w-[34rem] text-xl leading-snug sm:text-[1.375rem]">
        We&apos;re two people in Erode who design your posters and build your
        website as one job, so everything matches on launch day.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={contact} className="btn btn-black">
          Start a project
        </a>
        <a href="#pricing" className="btn btn-white">
          See prices
        </a>
      </div>
    </>
  );
}
