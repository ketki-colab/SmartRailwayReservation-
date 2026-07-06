package service;

import db.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;

public class PaymentService {

    public void makePayment(
            int bookingId,
            double amount)
    {

        try {

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "INSERT INTO payments(booking_id,amount,payment_status) VALUES(?,?,?)";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setInt(1, bookingId);
            ps.setDouble(2, amount);
            ps.setString(3, "SUCCESS");

            ps.executeUpdate();

            System.out.println(
                    "Payment Successful!"
            );

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }
}
